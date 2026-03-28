#!/usr/bin/env node
/**
 * Wrapper for md-to-pdf that renders Mermaid diagrams.
 * Uses mmdc (mermaid-cli) to pre-render diagrams to SVG, then runs md-to-pdf.
 *
 * Usage: node md-to-pdf-mermaid.js <input.md>
 * Output: <input.pdf> in same directory as input
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const inputPath = path.resolve(process.argv[2]);
if (!inputPath) {
  console.error('Usage: node md-to-pdf-mermaid.js <input.md>');
  process.exit(1);
}

const dir = path.dirname(inputPath);
const base = path.basename(inputPath, '.md');
const tempMdPath = path.join(dir, `${base}-temp.md`);
const tempPdfPath = path.join(dir, `${base}-temp.pdf`);
const outputPdfPath = path.join(dir, `${base}.pdf`);

// Track generated SVG files for cleanup
const svgFiles = [];

try {
  // Step 1: Use mmdc to pre-render mermaid blocks to SVGs in the markdown
  execSync(`mmdc -i "${inputPath}" -o "${tempMdPath}"`, { stdio: 'inherit' });

  // Find any SVG files mmdc created alongside the temp markdown
  const files = fs.readdirSync(dir);
  files.forEach(f => {
    if (f.startsWith(`${base}-temp`) && f.endsWith('.svg')) {
      svgFiles.push(path.join(dir, f));
    }
  });

  // Step 2: Run md-to-pdf on the pre-rendered markdown
  execSync(`md-to-pdf "${tempMdPath}"`, { stdio: 'inherit' });

  // Step 3: Move PDF to final location
  fs.copyFileSync(tempPdfPath, outputPdfPath);
  console.log(`\nPDF saved to: ${outputPdfPath}`);

} finally {
  // Cleanup temp files
  if (fs.existsSync(tempMdPath)) fs.unlinkSync(tempMdPath);
  if (fs.existsSync(tempPdfPath)) fs.unlinkSync(tempPdfPath);
  svgFiles.forEach(f => { if (fs.existsSync(f)) fs.unlinkSync(f); });
}
