module.exports = [
"[project]/frontend/.next-internal/server/app/api/generate-admit-cards/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/puppeteer [external] (puppeteer, esm_import)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

const mod = await __turbopack_context__.y("puppeteer");

__turbopack_context__.n(mod);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, true);}),
"[project]/frontend/app/api/generate-admit-cards/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$puppeteer__$5b$external$5d$__$28$puppeteer$2c$__esm_import$29$__ = __turbopack_context__.i("[externals]/puppeteer [external] (puppeteer, esm_import)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$puppeteer__$5b$external$5d$__$28$puppeteer$2c$__esm_import$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$puppeteer__$5b$external$5d$__$28$puppeteer$2c$__esm_import$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
async function POST(request) {
    try {
        console.log('PDF generation request received');
        // Parse request with proper encoding
        const body = await request.text();
        console.log('Request body length:', body.length);
        let finalContent = '';
        let filename = '';
        try {
            const parsed = JSON.parse(body);
            const { content, encodedContent, filename: parsedFilename } = parsed;
            filename = parsedFilename;
            console.log('Parsed content length:', content?.length || 0);
            console.log('Encoded content length:', encodedContent?.length || 0);
            console.log('Filename:', filename);
            // Use encoded content if available, otherwise use regular content
            if (encodedContent) {
                try {
                    finalContent = Buffer.from(encodedContent, 'base64').toString('utf-8');
                    console.log('Decoded content length:', finalContent.length);
                } catch (decodeError) {
                    console.error('Error decoding base64 content:', decodeError);
                    finalContent = content || '';
                }
            } else {
                finalContent = content || '';
            }
        } catch (parseError) {
            console.error('Error parsing JSON:', parseError);
            // Try to extract content directly from body if JSON parsing fails
            const match = body.match(/"content":"([^"]+)"/);
            if (match) {
                finalContent = match[1].replace(/\\"/g, '"').replace(/\\n/g, '\n');
                console.log('Extracted content directly from body, length:', finalContent.length);
            } else {
                throw new Error('Failed to parse request body');
            }
        }
        if (!finalContent) {
            console.log('Error: Content is empty');
            return __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                success: false,
                message: 'Content is required'
            }, {
                status: 400
            });
        }
        // Create complete HTML document with proper encoding
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admit Cards</title>
  <style>
    * {
      font-family: 'Kalpurush', Arial, Helvetica, sans-serif !important;
    }
    
    body {
      margin: 0;
      padding: 20px;
      font-family: 'Kalpurush', Arial, Helvetica, sans-serif !important;
      background: white;
    }
    
    .admit-card {
      background: white !important;
      page-break-after: always;
      break-after: page;
      margin-bottom: 20px;
    }
    
    .admit-card:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    
    @page {
      size: A4;
      margin: 15mm;
    }
  </style>
</head>
<body>
  ${finalContent}
</body>
</html>`;
        console.log('Launching Puppeteer browser...');
        let browser;
        try {
            // Launch Puppeteer with proper Unicode support
            browser = await __TURBOPACK__imported__module__$5b$externals$5d2f$puppeteer__$5b$external$5d$__$28$puppeteer$2c$__esm_import$29$__["default"].launch({
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu',
                    '--font-render-hinting=none',
                    '--disable-font-subpixel-positioning',
                    '--disable-lcd-text',
                    '--disable-web-security',
                    '--disable-features=VizDisplayCompositor',
                    '--single-process',
                    '--disable-background-timer-throttling',
                    '--disable-backgrounding-occluded-windows',
                    '--disable-renderer-backgrounding'
                ]
            });
            console.log('Browser launched successfully');
            const page = await browser.newPage();
            console.log('New page created');
            // Set proper encoding and viewport
            await page.setViewport({
                width: 1200,
                height: 800,
                deviceScaleFactor: 2
            });
            console.log('Viewport set');
            // Set content with proper encoding and wait for fonts
            console.log('Setting page content...');
            await page.setContent(html, {
                waitUntil: 'networkidle0',
                timeout: 30000
            });
            console.log('Page content set successfully');
            // Wait for fonts to load properly
            console.log('Waiting for fonts to load...');
            await page.evaluateHandle('document.fonts.ready');
            console.log('Fonts loaded');
            // Additional wait for rendering
            console.log('Waiting for rendering...');
            await new Promise((resolve)=>setTimeout(resolve, 1000));
            console.log('Rendering complete');
            // Generate PDF with proper encoding
            console.log('Generating PDF...');
            const pdfBuffer = await page.pdf({
                format: 'A4',
                printBackground: true,
                margin: {
                    top: '15mm',
                    right: '15mm',
                    bottom: '15mm',
                    left: '15mm'
                },
                preferCSSPageSize: true,
                displayHeaderFooter: false
            });
            console.log('PDF generated successfully, buffer size:', pdfBuffer.length);
            await browser.close();
            console.log('Browser closed');
            // Convert to Uint8Array to handle binary data properly
            const uint8Array = new Uint8Array(pdfBuffer);
            console.log('PDF converted to Uint8Array, size:', uint8Array.length);
            // Return PDF as binary response
            console.log('Returning PDF response');
            return new __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"](uint8Array, {
                status: 200,
                headers: {
                    'Content-Type': 'application/pdf',
                    'Content-Disposition': `attachment; filename="${filename || 'admit-cards.pdf'}"`,
                    'Content-Length': uint8Array.length.toString()
                }
            });
        } catch (browserError) {
            console.error('Browser operation failed:', browserError);
            if (browser) {
                try {
                    await browser.close();
                } catch (closeError) {
                    console.error('Error closing browser:', closeError);
                }
            }
            throw browserError;
        }
    } catch (error) {
        console.error('Error generating PDF:', error);
        console.error('Error details:', {
            message: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined,
            name: error instanceof Error ? error.name : undefined
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: false,
            message: 'PDF generation failed',
            error: error instanceof Error ? error.message : 'Unknown error'
        }, {
            status: 500
        });
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__597c5bdc._.js.map