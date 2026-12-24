import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument, StandardFonts } from 'pdf-lib';

import { createApp } from '../src/app.js';
import { verifyAndBuildCitations } from '../src/services/citationVerifier.js';
import { analysisResponseSchema } from '../src/validators/analysisSchema.js';

async function buildSamplePdfBuffer(lines) {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 750]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  let y = 700;
  for (const line of lines) {
    page.drawText(line, { x: 48, y, size: 11, font });
    y -= 20;
  }

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}

async function runTests() {
  let passed = 0;
  const check = async (name, fn) => {
    try {
      await fn();
      passed += 1;
      console.log(`PASS: ${name}`);
    } catch (err) {
      console.error(`FAIL: ${name}`);
      throw err;
    }
  };

  // 1. Citation verifier unit tests
  await check('Citation verifier matches exact, wrapped whitespace, and flags unfound quotes', async () => {
    const contract =
      'Clause 3. Service Bond: Employee shall pay\nINR 2,50,000 if leaving within twenty-four (24) months.\nClause 4. Salary is INR 40,000 per month.';

    const mockAnalysis = {
      document_type: 'Employment Offer Letter',
      overall_risk_score: 78,
      risk_verdict: 'High Risk — Negotiate First',
      executive_summary: [
        'Includes a 24-month service bond.',
        'Imposes an INR 2,50,000 exit penalty.',
        'Monthly salary is INR 40,000.',
        'Notice and overtime terms need review.',
      ],
      key_facts: [
        {
          label: 'Compensation or Rent',
          value: 'INR 40,000 per month',
          source_quote: 'Salary is INR 40,000 per month.',
        },
        {
          label: 'Notice Period',
          value: 'Not stated in contract',
          source_quote: 'Not stated in contract',
        },
      ],
      red_flags: [
        {
          id: 'RF-1',
          clause_title: '24-Month Service Bond',
          severity: 'High',
          category: 'Service Bond',
          verbatim_quote: 'Employee shall pay INR 2,50,000 if leaving within twenty-four (24) months.',
          plain_english_risk: 'Forces you to pay a heavy penalty to exit early.',
          negotiation_question: 'Can the service bond be waived after probation?',
          safer_rewrite: 'No service bond shall apply after completion of a 3-month probation.',
        },
        {
          id: 'RF-2',
          clause_title: 'Unverified Sample Test',
          severity: 'Low',
          category: 'Other',
          verbatim_quote: 'This sentence does not exist anywhere in the contract text.',
          plain_english_risk: 'Testing unverified quote handling.',
          negotiation_question: 'Please clarify.',
          safer_rewrite: 'Clarify terms.',
        },
      ],
      missing_protections: ['Clear mutual notice period'],
      citations: ['Salary is INR 40,000 per month.'],
    };

    analysisResponseSchema.parse(mockAnalysis);
    const { analysis, verificationStats } = verifyAndBuildCitations(mockAnalysis, contract);

    assert.equal(analysis.key_facts[0].quote_verified, true);
    assert.equal(analysis.key_facts[1].source_quote, '');
    assert.equal(analysis.key_facts[1].quote_verified, false);
    assert.equal(analysis.red_flags[0].quote_verified, true);
    // Snapped back to raw substring containing \n
    assert.equal(
      analysis.red_flags[0].verbatim_quote,
      'Employee shall pay\nINR 2,50,000 if leaving within twenty-four (24) months.'
    );
    assert.equal(analysis.red_flags[1].quote_verified, false);
    assert.equal(verificationStats.verifiedCitations, 2);
    assert.equal(verificationStats.unverifiedCitations, 1);
  });

  // 2. Schema validation negative cases
  await check('Zod schema rejects non-4 executive summaries and invalid severities', async () => {
    assert.throws(() =>
      analysisResponseSchema.parse({
        document_type: 'Lease',
        overall_risk_score: 50,
        risk_verdict: 'Review Carefully',
        executive_summary: ['Only one bullet'],
        key_facts: [{ label: 'Parties', value: 'A & B', source_quote: '' }],
        red_flags: [],
        missing_protections: [],
        citations: [],
      })
    );
  });

  // Start ephemeral Express server for HTTP API tests
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await check('GET /api/health returns service status and limits', async () => {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.status, 'ok');
      assert.equal(typeof data.geminiConfigured, 'boolean');
      assert.equal(typeof data.limits.maxFileSizeMb, 'number');
    });

    await check('GET /api/samples returns 3 fictional demo contracts', async () => {
      const res = await fetch(`${baseUrl}/api/samples`);
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.samples.length, 3);
      assert.ok(data.samples.every((s) => s.isFictionalDemo === true && s.text.length > 500));
    });

    await check('POST /api/analyze/extract parses a real generated PDF and cleans up temp file', async () => {
      const pdfBuf = await buildSamplePdfBuffer([
        'FREELANCE SERVICES AGREEMENT',
        'Section 1. Fees: Client shall pay Contractor USD 3,000 within 15 days.',
        'Section 2. Revisions: Up to two rounds of revisions are included.',
      ]);
      const form = new FormData();
      form.append('file', new Blob([pdfBuf], { type: 'application/pdf' }), 'freelance-test.pdf');

      const res = await fetch(`${baseUrl}/api/analyze/extract`, { method: 'POST', body: form });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.sourceType, 'pdf');
      assert.match(data.text, /FREELANCE SERVICES AGREEMENT/);
      assert.match(data.text, /USD 3,000/);

      const tempDir = path.join(os.tmpdir(), 'contractlens-uploads');
      const remaining = await fs.readdir(tempDir).catch(() => []);
      assert.equal(remaining.length, 0, 'Temporary upload directory must be clean after request');
    });

    await check('POST /api/analyze/extract parses valid .txt file', async () => {
      const txtContent =
        'RENTAL LEASE AGREEMENT\nTenant agrees to pay monthly rent of INR 25,000 with 30 days notice.';
      const form = new FormData();
      form.append('file', new Blob([txtContent], { type: 'text/plain' }), 'lease.txt');

      const res = await fetch(`${baseUrl}/api/analyze/extract`, { method: 'POST', body: form });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.sourceType, 'txt');
      assert.match(data.text, /INR 25,000/);
    });

    await check('POST /api/analyze/extract rejects unsupported extensions and fake PDFs', async () => {
      const badExtForm = new FormData();
      badExtForm.append('file', new Blob(['hello world'], { type: 'application/octet-stream' }), 'malware.exe');
      const badExtRes = await fetch(`${baseUrl}/api/analyze/extract`, { method: 'POST', body: badExtForm });
      assert.equal(badExtRes.status, 415);

      const fakePdfForm = new FormData();
      fakePdfForm.append(
        'file',
        new Blob(['This is definitely not a PDF binary header'], { type: 'application/pdf' }),
        'fake.pdf'
      );
      const fakePdfRes = await fetch(`${baseUrl}/api/analyze/extract`, { method: 'POST', body: fakePdfForm });
      assert.equal(fakePdfRes.status, 400);

      const tempDir = path.join(os.tmpdir(), 'contractlens-uploads');
      const remaining = await fs.readdir(tempDir).catch(() => []);
      assert.equal(remaining.length, 0);
    });

    await check('POST /api/analyze rejects empty payload with 400', async () => {
      const res = await fetch(`${baseUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 400);
    });

    await check('POST /api/analyze/extract rejects binary content disguised as .txt with 400', async () => {
      const binaryTxtForm = new FormData();
      const buf = Buffer.from([0x48, 0x65, 0x00, 0x01, 0x02, 0x03]);
      binaryTxtForm.append('file', new Blob([buf], { type: 'text/plain' }), 'binary.txt');
      const res = await fetch(`${baseUrl}/api/analyze/extract`, { method: 'POST', body: binaryTxtForm });
      assert.equal(res.status, 400);
    });

    await check('CORS headers allow configured frontend origin and block unknown origin', async () => {
      const allowedRes = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: 'http://localhost:5173' },
      });
      assert.equal(allowedRes.status, 200);
      assert.equal(allowedRes.headers.get('access-control-allow-origin'), 'http://localhost:5173');

      const blockedRes = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: 'https://evil-untrusted-origin.example' },
      });
      assert.equal(blockedRes.status, 403);
    });

    await check('GET /api/history returns clean 503 when Firebase is unconfigured', async () => {
      const healthRes = await fetch(`${baseUrl}/api/health`);
      const healthData = await healthRes.json();
      if (!healthData.firestore?.configured) {
        const res = await fetch(`${baseUrl}/api/history`);
        assert.equal(res.status, 503);
        const body = await res.json();
        assert.equal(body.error.code, 'FIRESTORE_NOT_CONFIGURED');
      }
    });

    await check('POST /api/analyze returns clean 503 when GEMINI_API_KEY is unconfigured', async () => {
      const healthRes = await fetch(`${baseUrl}/api/health`);
      const healthData = await healthRes.json();
      if (!healthData.geminiConfigured) {
        const res = await fetch(`${baseUrl}/api/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sampleId: 'fresher-swe-offer' }),
        });
        assert.equal(res.status, 503);
        const body = await res.json();
        assert.equal(body.error.code, 'GEMINI_NOT_CONFIGURED');
      }
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  console.log(`\nAll ${passed} backend tests passed.`);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
