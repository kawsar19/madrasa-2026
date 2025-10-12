import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  let browser;
  
  try {
    const body = await request.json();
    const { html, filename } = body;

    if (!html) {
      return NextResponse.json(
        { error: 'HTML content is required' },
        { status: 400 }
      );
    }

    // Read and encode Kalpurush font
    const fontPath = path.join(process.cwd(), 'public', 'fonts', 'Kalpurush.ttf');
    const fontBuffer = fs.readFileSync(fontPath);
    const fontBase64 = fontBuffer.toString('base64');

    // Launch browser
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });

    const page = await browser.newPage();
    
    // Embed Kalpurush font in PDF
    const htmlWithFont = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            @font-face {
              font-family: 'Kalpurush';
              src: url(data:font/truetype;charset=utf-8;base64,${fontBase64}) format('truetype');
              font-weight: normal;
              font-style: normal;
            }
            * {
              font-family: 'Kalpurush', Arial, Helvetica, sans-serif !important;
            }
            body {
              font-family: 'Kalpurush', Arial, Helvetica, sans-serif !important;
            }
            @media print {
              * {
                font-family: 'Kalpurush', Arial, Helvetica, sans-serif !important;
              }
            }
          </style>
        </head>
        <body>
          ${html}
        </body>
      </html>
    `;
    
    // Set content
    await page.setContent(htmlWithFont, {
      waitUntil: 'networkidle0',
    });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: {
        top: '15mm',
        right: '15mm',
        bottom: '15mm',
        left: '15mm',
      },
      printBackground: true,
      preferCSSPageSize: true,
    });

    await browser.close();

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename || 'admit-cards.pdf'}"`,
      },
    });
  } catch (error: any) {
    console.error('Error generating PDF:', error);
    
    if (browser) {
      await browser.close();
    }

    return NextResponse.json(
      { error: 'Failed to generate PDF', message: error.message },
      { status: 500 }
    );
  }
}

