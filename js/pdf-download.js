// ============================================================
// UNIVERSITY-STANDARD PDF GENERATION FUNCTION
// Uses jsPDF direct text rendering for sharp, small PDFs
// ============================================================

async function registerUnicodePdfFonts(pdf) {
    const script = Array.from(document.scripts).find(s => /(?:^|\/)js\/pdf-download\.js(?:\?|$)/.test(s.src));
    const fontBaseUrl = new URL('../assets/fonts/', script ? script.src : window.location.href).href;
    const fonts = [
        ['SegoeUI.ttf', 'SegoeUI', 'normal'],
        ['SegoeUI-Bold.ttf', 'SegoeUI', 'bold'],
        ['SegoeUI-Italic.ttf', 'SegoeUI', 'italic'],
        ['SegoeUI-BoldItalic.ttf', 'SegoeUI', 'bolditalic'],
        ['Consolas.ttf', 'Consolas', 'normal'],
        ['Consolas-Bold.ttf', 'Consolas', 'bold']
    ];

    function arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        const chunkSize = 0x8000;
        let binary = '';

        for (let i = 0; i < bytes.length; i += chunkSize) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
        }

        return btoa(binary);
    }

    if (!registerUnicodePdfFonts.fontData) {
        if (window.PDF_UNICODE_FONTS) {
            registerUnicodePdfFonts.fontData = window.PDF_UNICODE_FONTS;
        } else {
            registerUnicodePdfFonts.fontData = {};

            for (const [fileName] of fonts) {
                const response = await fetch(fontBaseUrl + fileName);
                if (!response.ok) {
                    throw new Error(`Unable to load PDF font: ${fileName}`);
                }

                registerUnicodePdfFonts.fontData[fileName] = arrayBufferToBase64(await response.arrayBuffer());
            }
        }
    }

    for (const [fileName, family, style] of fonts) {
        pdf.addFileToVFS(fileName, registerUnicodePdfFonts.fontData[fileName]);
        pdf.addFont(fileName, family, style);
    }
}

async function downloadLessonAsPDF() {
    const button = event.currentTarget || event.target;
    const originalText = button.innerHTML;
    button.innerHTML = '⏳ Generating PDF...';
    button.disabled = true;

    // Extract lesson metadata from the page
    const lessonBadge = document.querySelector('.lesson-badge');
    const lessonTitle = document.querySelector('.lesson-hero h2');
    const lessonDesc = document.querySelector('.lesson-hero p');
    
    function getCourseInfo() {
        const pageTitle = document.title || '';
        const path = window.location.pathname || '';
        const isPF1 = /pf1-/i.test(path) || /\bPF\s*1\b/i.test(pageTitle) || /Object-Oriented Programming/i.test(pageTitle);
        const isIPT1 = /ipt1-/i.test(path) || /\bIPT\s*1\b/i.test(pageTitle) || /Integrative Programming and Technologies 1/i.test(pageTitle);
        const isCC2 = /cc2-/i.test(path) || /CC2 Computer Programming 1/i.test(pageTitle);

        if (isPF1) {
            return {
                coverLabel: 'PF 1 - Object-Oriented Programming (Python)',
                footerLabel: 'PF 1: Object-Oriented Programming (Python)',
                references: [
                    'Gaddis, T. (2021). Starting Out with Python (5th ed.). Pearson.',
                    'Matthes, E. (2023). Python Crash Course: A Hands-On, Project-Based Introduction to Programming (3rd ed.). No Starch Press.',
                    'Phillips, D. (2018). Python 3 Object-Oriented Programming (3rd ed.). Packt Publishing.',
                    'Lott, S. F. (2020). Object-Oriented Python: Master OOP by Building Games and GUIs. No Starch Press.',
                    'Lutz, M. (2013). Learning Python (5th ed.). O\'Reilly Media.',
                    'Python Software Foundation. (n.d.). Python Official Documentation. https://docs.python.org/3/'
                ]
            };
        }

        if (isIPT1) {
            return {
                coverLabel: 'IPT 1 - Integrative Programming and Technologies 1',
                footerLabel: 'IPT 1: Integrative Programming and Technologies 1',
                references: [
                    'PHP Group. (n.d.). PHP Manual and Language Reference. https://www.php.net/docs.php',
                    'Oracle Corporation. (n.d.). MySQL Reference Manual. https://dev.mysql.com/doc/',
                    'Tailwind Labs. (n.d.). Tailwind CSS Documentation. https://tailwindcss.com/docs',
                    'MDN Web Docs. (n.d.). Web Platform Documentation. https://developer.mozilla.org/',
                    'Sommerville, I. (2016). Software Engineering (10th ed.). Pearson.',
                    'Nixon, R. (2021). Learning PHP, MySQL and JavaScript: With jQuery, CSS and HTML5 (6th ed.). O\'Reilly Media.'
                ]
            };
        }

        if (isCC2) {
            return {
                coverLabel: 'CC2 - Computer Programming 1',
                footerLabel: 'CC2: Computer Programming 1',
                references: [
                    'Gaddis, T. (2021). Starting Out with Python (5th ed.). Pearson.',
                    'Matthes, E. (2023). Python Crash Course: A Hands-On, Project-Based Introduction to Programming (3rd ed.). No Starch Press.',
                    'Sweigart, A. (2019). Automate the Boring Stuff with Python (2nd ed.). No Starch Press.',
                    "Downey, A. B. (2015). Think Python: How to Think Like a Computer Scientist (2nd ed.). O'Reilly Media.",
                    'Severance, C. R. (2016). Python for Everybody: Exploring Data in Python 3. CreateSpace.',
                    'Python Software Foundation. (n.d.). Python Official Documentation and Tutorials. Retrieved from https://docs.python.org/3/'
                ]
            };
        }

        return {
            coverLabel: 'CCS - Computer Programming 2',
            footerLabel: 'CCS: Computer Programming 2',
            references: [
                'Deitel, P., & Deitel, H. (2020). Java How to Program, Early Objects (11th ed.). Pearson.',
                'Liang, Y. D. (2019). Introduction to Java Programming and Data Structures (12th ed.). Pearson.',
                'Oracle Corporation. (2024). The Java Tutorials. https://docs.oracle.com/javase/tutorial/',
                'Horstmann, C. S. (2018). Core Java Volume I - Fundamentals (11th ed.). Prentice Hall.',
                'Schildt, H. (2018). Java: A Beginners Guide (8th ed.). McGraw-Hill Education.'
            ]
        };
    }

    // Roman numeral to Arabic number converter
    function romanToArabic(roman) {
        const romanMap = { 'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000 };
        let result = 0;
        const str = roman.trim().toUpperCase();
        for (let i = 0; i < str.length; i++) {
            const current = romanMap[str[i]] || 0;
            const next = romanMap[str[i + 1]] || 0;
            result += (current < next) ? -current : current;
        }
        return result;
    }

    function getLessonNumber(lessonText) {
        const rawNumber = lessonText.replace(/Lesson/i, '').trim();
        const numericMatch = rawNumber.match(/\d+/);

        if (numericMatch) {
            return {
                display: numericMatch[0],
                filename: numericMatch[0]
            };
        }

        const romanNumber = rawNumber || 'I';
        return {
            display: romanNumber,
            filename: romanToArabic(romanNumber)
        };
    }

    const lessonNumber = getLessonNumber(lessonBadge ? lessonBadge.textContent : 'Lesson I');
    const courseInfo = getCourseInfo();
    const titleText = lessonTitle ? lessonTitle.textContent.trim() : 'Lesson';

    const lessonData = {
        number: lessonNumber.display,
        title: titleText,
        subtitle: lessonDesc ? lessonDesc.textContent.trim() : '',
        filename: 'Lesson ' + lessonNumber.filename + ' - ' + titleText + '.pdf'
    };

    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        await registerUnicodePdfFonts(pdf);
        const textFont = 'SegoeUI';
        const codeFont = 'Consolas';

        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);
        const topMargin = 20;
        const bottomMargin = 25;
        let currentY = topMargin;

        // Helper: Check if we need a new page
        function checkPageBreak(neededHeight) {
            if (currentY + neededHeight > pageHeight - bottomMargin) {
                pdf.addPage();
                currentY = topMargin;
                return true;
            }
            return false;
        }

        // Helper: Add text with word wrap
        function addText(text, fontSize, fontStyle = 'normal', color = [0, 0, 0], indent = 0) {
            pdf.setFont(textFont, fontStyle);
            pdf.setFontSize(fontSize);
            pdf.setTextColor(color[0], color[1], color[2]);
            const lines = pdf.splitTextToSize(text, contentWidth - indent);
            const lineHeight = fontSize * 0.45;

            lines.forEach(line => {
                checkPageBreak(lineHeight + 2);
                pdf.text(line, margin + indent, currentY);
                currentY += lineHeight;
            });
            currentY += 2;
        }

        // Helper: Add code block
        function addCodeBlock(code, label = '') {
            const codeLines = code.split('\n').filter(l => l.trim());
            const lineH = 3.5;
            const blockHeight = (codeLines.length * lineH) + 12;
            checkPageBreak(Math.min(blockHeight, 60));

            // Label bar
            if (label) {
                pdf.setFillColor(35, 39, 55);
                pdf.roundedRect(margin, currentY - 2, contentWidth, 7, 1.5, 1.5, 'F');
                // Cover bottom corners so code bg meets cleanly
                pdf.setFillColor(35, 39, 55);
                pdf.rect(margin, currentY + 2, contentWidth, 3, 'F');
                pdf.setFont(textFont, 'bold');
                pdf.setFontSize(7.5);
                pdf.setTextColor(180, 185, 200);
                pdf.text(label, margin + 4, currentY + 2.5);
                currentY += 7;
            }

            // Code background
            const codeStartY = currentY - 2;
            const bgHeight = Math.min(codeLines.length * lineH + 6, pageHeight - bottomMargin - currentY - 5);
            pdf.setFillColor(30, 30, 46);
            if (!label) {
                pdf.roundedRect(margin, codeStartY, contentWidth, bgHeight, 1.5, 1.5, 'F');
            } else {
                pdf.rect(margin, codeStartY, contentWidth, bgHeight, 'F');
                // Round only bottom corners
                pdf.roundedRect(margin, codeStartY + bgHeight - 3, contentWidth, 3, 1.5, 1.5, 'F');
            }

            // Line numbers + code
            pdf.setFont(codeFont, 'normal');
            pdf.setFontSize(7.5);
            currentY += 2;
            const gutterWidth = 8;

            codeLines.forEach((line, i) => {
                if (currentY > pageHeight - bottomMargin - 5) {
                    pdf.addPage();
                    currentY = topMargin + 5;
                    // Draw continued code background for the new page
                    const remainingLines = codeLines.length - i;
                    const contBgH = Math.min(remainingLines * lineH + 6, pageHeight - topMargin - bottomMargin - 10);
                    pdf.setFillColor(30, 30, 46);
                    pdf.roundedRect(margin, currentY - 3, contentWidth, contBgH, 1.5, 1.5, 'F');
                    pdf.setFont(codeFont, 'normal');
                    pdf.setFontSize(7.5);
                    currentY += 1;
                }
                // Line number
                pdf.setTextColor(100, 110, 130);
                pdf.text(String(i + 1), margin + gutterWidth - 1, currentY, { align: 'right' });
                // Code text
                pdf.setTextColor(205, 214, 244);
                pdf.text(line.substring(0, 85), margin + gutterWidth + 2, currentY);
                currentY += lineH;
            });
            currentY += 5;
        }

        // Helper: Add section header
        function addSectionHeader(title) {
            // Require room for header + at least some following content
            checkPageBreak(50);

            // Navy left accent bar
            pdf.setFillColor(26, 54, 93);
            pdf.rect(margin, currentY - 3, 1.2, 10, 'F');

            // Light background
            pdf.setFillColor(243, 246, 252);
            pdf.rect(margin + 1.2, currentY - 3, contentWidth - 1.2, 10, 'F');

            // Bottom border
            pdf.setDrawColor(26, 54, 93);
            pdf.setLineWidth(0.2);
            pdf.line(margin, currentY + 7, margin + contentWidth, currentY + 7);

            pdf.setFont(textFont, 'bold');
            pdf.setFontSize(12);
            pdf.setTextColor(26, 54, 93);
            pdf.text(title, margin + 4, currentY + 4);
            currentY += 14;
        }

        // Helper: Add bullet point
        function addBullet(text, indent = 0) {
            pdf.setFont(textFont, 'normal');
            pdf.setFontSize(10);
            pdf.setTextColor(0, 0, 0);
            const bulletX = margin + indent;
            const textX = bulletX + 5;
            const lines = pdf.splitTextToSize(text, contentWidth - indent - 5);
            const lineHeight = 4.5;
            
            checkPageBreak(lines.length * lineHeight + 2);
            pdf.text('•', bulletX, currentY);
            lines.forEach((line, i) => {
                pdf.text(line, textX, currentY);
                currentY += lineHeight;
            });
            currentY += 1;
        }

        // ============================================================
        // PAGE 1: COVER PAGE
        // ============================================================

        const navy = [26, 54, 93];
        const gold = [180, 150, 60];

        // Top decorative band
        pdf.setFillColor(navy[0], navy[1], navy[2]);
        pdf.rect(0, 0, pageWidth, 8, 'F');
        pdf.setFillColor(gold[0], gold[1], gold[2]);
        pdf.rect(0, 8, pageWidth, 1.5, 'F');

        // Load and add logo
        try {
            const logoImg = new Image();
            logoImg.crossOrigin = 'anonymous';
            await new Promise((resolve, reject) => {
                logoImg.onload = resolve;
                logoImg.onerror = reject;
                logoImg.src = '../assets/logo/HCCCI-Logo.png';
            });
            const logoSize = 28;
            pdf.addImage(logoImg, 'PNG', (pageWidth - logoSize) / 2, 18, logoSize, logoSize);
        } catch (e) {
            console.warn('Logo could not be loaded:', e);
        }

        pdf.setFont(textFont, 'bold');
        pdf.setFontSize(16);
        pdf.setTextColor(navy[0], navy[1], navy[2]);
        pdf.text('HOLY CHILD CENTRAL COLLEGES, INC.', pageWidth / 2, 55, { align: 'center' });

        pdf.setFont(textFont, 'normal');
        pdf.setFontSize(11);
        pdf.setTextColor(80, 80, 80);
        pdf.text('College of Computer Studies', pageWidth / 2, 63, { align: 'center' });
        pdf.setFontSize(10);
        pdf.text('Surallah, South Cotabato', pageWidth / 2, 70, { align: 'center' });

        // Divider
        pdf.setDrawColor(gold[0], gold[1], gold[2]);
        pdf.setLineWidth(0.6);
        pdf.line(55, 78, pageWidth - 55, 78);

        // Course label
        pdf.setFont(textFont, 'normal');
        pdf.setFontSize(11);
        pdf.setTextColor(80, 80, 80);
        pdf.text(courseInfo.coverLabel, pageWidth / 2, 92, { align: 'center' });

        // Lesson number badge
        pdf.setFont(textFont, 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(navy[0], navy[1], navy[2]);
        const lessonLabel = 'LESSON ' + lessonData.number;
        const badgeW = pdf.getTextWidth(lessonLabel) + 14;
        const badgeX = (pageWidth - badgeW) / 2;
        pdf.setFillColor(240, 244, 250);
        pdf.setDrawColor(navy[0], navy[1], navy[2]);
        pdf.setLineWidth(0.4);
        pdf.roundedRect(badgeX, 102, badgeW, 10, 2, 2, 'FD');
        pdf.text(lessonLabel, pageWidth / 2, 109, { align: 'center' });

        // Title
        pdf.setFont(textFont, 'bold');
        pdf.setFontSize(20);
        pdf.setTextColor(0, 0, 0);
        const titleLines = pdf.splitTextToSize(lessonData.title, 150);
        let titleY = 130;
        titleLines.forEach(line => {
            pdf.text(line, pageWidth / 2, titleY, { align: 'center' });
            titleY += 9;
        });

        // Subtitle
        if (lessonData.subtitle) {
            pdf.setFont(textFont, 'italic');
            pdf.setFontSize(10);
            pdf.setTextColor(100, 100, 100);
            const subtitleLines = pdf.splitTextToSize(lessonData.subtitle, 140);
            let subtitleY = titleY + 4;
            subtitleLines.forEach(line => {
                pdf.text(line, pageWidth / 2, subtitleY, { align: 'center' });
                subtitleY += 5;
            });
        }

        // Lower divider
        pdf.setDrawColor(gold[0], gold[1], gold[2]);
        pdf.setLineWidth(0.6);
        pdf.line(55, 185, pageWidth - 55, 185);

        // Instructor info block
        pdf.setFont(textFont, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        pdf.text('Prepared by:', pageWidth / 2, 198, { align: 'center' });
        pdf.setFont(textFont, 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        pdf.text('Jastine M. Gatdula', pageWidth / 2, 206, { align: 'center' });
        pdf.setFont(textFont, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        pdf.text('Instructor, College of Computer Studies', pageWidth / 2, 213, { align: 'center' });

        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text('Academic Year 2026\u20132027  |  First Semester', pageWidth / 2, 228, { align: 'center' });

        // Bottom decorative band
        pdf.setFillColor(navy[0], navy[1], navy[2]);
        pdf.rect(0, pageHeight - 8, pageWidth, 8, 'F');
        pdf.setFillColor(gold[0], gold[1], gold[2]);
        pdf.rect(0, pageHeight - 9.5, pageWidth, 1.5, 'F');

        // ============================================================
        // CONTENT PAGES - Extract and render text directly
        // ============================================================
        pdf.addPage();
        currentY = topMargin;

        // Get lesson content
        const lessonContent = document.querySelector('.lesson-content');
        if (!lessonContent) throw new Error('Lesson content not found');

        // Process each section
        const sections = lessonContent.querySelectorAll('.section-card');
        
        sections.forEach((section, sectionIndex) => {
            // Skip interactive sections
            if (section.classList.contains('try-it-section') || 
                section.classList.contains('predict-output') ||
                section.classList.contains('interactive-section')) {
                return;
            }

            // Get section title
            const h3 = section.querySelector('h3');
            if (h3) {
                addSectionHeader(h3.textContent.trim());
            }

            // Process content elements
            const elements = section.querySelectorAll('p, h4, ul, ol, .code-example, table, .info-box, .warning-box');
            
            elements.forEach(el => {
                // Skip if inside interactive section
                if (el.closest('.try-it-section') || el.closest('.predict-output')) return;

                if (el.tagName === 'H4') {
                    // Keep heading with following content — require room for heading + ~40mm
                    checkPageBreak(45);
                    pdf.setFont(textFont, 'bold');
                    pdf.setFontSize(11);
                    pdf.setTextColor(51, 51, 51);
                    pdf.text(el.textContent.trim(), margin, currentY);
                    currentY += 7;
                }
                else if (el.tagName === 'P') {
                    const text = el.textContent.trim();
                    if (text) addText(text, 10, 'normal', [0, 0, 0]);
                }
                else if (el.tagName === 'UL' || el.tagName === 'OL') {
                    const items = el.querySelectorAll(':scope > li');
                    items.forEach((li, i) => {
                        const text = li.textContent.trim();
                        if (el.tagName === 'OL') {
                            addText(`${i + 1}. ${text}`, 10, 'normal', [0, 0, 0], 3);
                        } else {
                            addBullet(text);
                        }
                    });
                    currentY += 2;
                }
                else if (el.classList.contains('code-example')) {
                    const label = el.querySelector('.code-label');
                    const pre = el.querySelector('pre');
                    if (pre) {
                        // Get code from .line-numbers-content if line numbers were added, else from pre directly
                        const codeEl = pre.querySelector('.line-numbers-content') || pre.querySelector('code') || pre;
                        const code = codeEl.textContent.trim();
                        // Get label text without the Copy button text
                        let labelText = '';
                        if (label) {
                            const clone = label.cloneNode(true);
                            const btn = clone.querySelector('.code-copy-btn');
                            if (btn) btn.remove();
                            labelText = clone.textContent.trim();
                        }
                        addCodeBlock(code, labelText);
                    }
                }
                else if (el.tagName === 'TABLE') {
                    const rows = el.querySelectorAll('tr');
                    if (rows.length === 0) return;
                    
                    const headers = el.querySelectorAll('th');
                    const cols = headers.length || el.querySelector('tr')?.querySelectorAll('td').length || 3;
                    const colWidth = contentWidth / cols;
                    const cellPadding = 2;
                    const lineH = 3.5;
                    
                    let tableY = currentY;
                    
                    // Header row
                    if (headers.length > 0) {
                        pdf.setFont(textFont, 'bold');
                        pdf.setFontSize(9);
                        
                        // Calculate wrapped lines for each header cell
                        const headerWrapped = [];
                        let maxHeaderLines = 1;
                        headers.forEach(th => {
                            const lines = pdf.splitTextToSize(th.textContent.trim(), colWidth - 4);
                            headerWrapped.push(lines);
                            if (lines.length > maxHeaderLines) maxHeaderLines = lines.length;
                        });
                        
                        const headerRowH = maxHeaderLines * lineH + cellPadding * 2;
                        checkPageBreak(headerRowH + 5);
                        tableY = currentY;
                        
                        pdf.setFillColor(230, 240, 255);
                        pdf.rect(margin, tableY - 3, contentWidth, headerRowH, 'F');
                        pdf.setTextColor(0, 0, 0);
                        
                        headerWrapped.forEach((lines, i) => {
                            let ly = tableY - 3 + cellPadding + lineH * 0.7;
                            lines.forEach(line => {
                                pdf.text(line, margin + (i * colWidth) + 2, ly);
                                ly += lineH;
                            });
                        });
                        tableY += headerRowH;
                    }
                    
                    // Data rows
                    pdf.setFont(textFont, 'normal');
                    pdf.setFontSize(9);
                    const dataRows = el.querySelectorAll('tbody tr, tr:not(:first-child)');
                    dataRows.forEach(row => {
                        if (row.querySelector('th')) return;
                        const cells = row.querySelectorAll('td');
                        
                        // Calculate wrapped lines for each cell
                        const cellWrapped = [];
                        let maxLines = 1;
                        cells.forEach(td => {
                            const lines = pdf.splitTextToSize(td.textContent.trim(), colWidth - 4);
                            cellWrapped.push(lines);
                            if (lines.length > maxLines) maxLines = lines.length;
                        });
                        
                        const rowH = maxLines * lineH + cellPadding * 2;
                        checkPageBreak(rowH);
                        
                        cellWrapped.forEach((lines, i) => {
                            let ly = tableY + cellPadding + lineH * 0.7;
                            lines.forEach(line => {
                                pdf.text(line, margin + (i * colWidth) + 2, ly);
                                ly += lineH;
                            });
                        });
                        
                        // Row separator line
                        pdf.setDrawColor(210, 210, 210);
                        pdf.line(margin, tableY + rowH, margin + contentWidth, tableY + rowH);
                        
                        tableY += rowH;
                    });
                    
                    // Table border
                    pdf.setDrawColor(180, 180, 180);
                    pdf.rect(margin, currentY - 3, contentWidth, tableY - currentY + 3);
                    
                    currentY = tableY + 5;
                }
                else if (el.classList.contains('info-box') || el.classList.contains('warning-box')) {
                    // Use innerText to preserve <br> line breaks
                    const text = el.innerText.trim();
                    const isWarning = el.classList.contains('warning-box');
                    const accent = isWarning ? [200, 50, 50] : [26, 54, 93];
                    const bg = isWarning ? [255, 248, 248] : [243, 246, 252];

                    // Split each source line individually, then wrap
                    const sourceLines = text.split('\n');
                    const lines = [];
                    sourceLines.forEach(sl => {
                        const trimmed = sl.trimEnd();
                        if (trimmed === '') return;
                        const wrapped = pdf.splitTextToSize(trimmed, contentWidth - 12);
                        wrapped.forEach(w => lines.push(w));
                    });
                    const lineH = 4.2;
                    const totalHeight = lines.length * lineH + 8;

                    // If it fits on one page, draw it simply
                    if (currentY + totalHeight < pageHeight - bottomMargin) {
                        pdf.setFillColor(bg[0], bg[1], bg[2]);
                        pdf.roundedRect(margin, currentY - 2, contentWidth, totalHeight, 1.5, 1.5, 'F');
                        pdf.setFillColor(accent[0], accent[1], accent[2]);
                        pdf.rect(margin, currentY - 2, 1.2, totalHeight, 'F');

                        pdf.setFont(textFont, 'bold');
                        pdf.setFontSize(9);
                        pdf.setTextColor(accent[0], accent[1], accent[2]);
                        pdf.text(isWarning ? 'Warning' : 'Note', margin + 5, currentY + 2);
                        currentY += 6;

                        pdf.setFont(textFont, 'normal');
                        pdf.setFontSize(9);
                        pdf.setTextColor(40, 40, 40);
                        lines.forEach(line => {
                            pdf.text(line, margin + 5, currentY);
                            currentY += lineH;
                        });
                        currentY += 5;
                    } else {
                        // Multi-page: partition lines into page-sized chunks, draw bg then text per chunk
                        const labelH = lineH + 1;
                        const availFirst = pageHeight - bottomMargin - currentY - 2;
                        const availFull = pageHeight - bottomMargin - topMargin - 7;

                        // Partition lines into pages
                        const pages = [];
                        let remaining = [...lines];
                        let isFirst = true;
                        while (remaining.length > 0) {
                            const avail = isFirst ? availFirst : availFull;
                            const overhead = isFirst ? labelH : 0;
                            const maxLines = Math.max(1, Math.floor((avail - overhead) / lineH));
                            pages.push({ lines: remaining.splice(0, maxLines), hasLabel: isFirst });
                            isFirst = false;
                        }

                        pages.forEach((page, pageIdx) => {
                            if (pageIdx > 0) {
                                pdf.addPage();
                                currentY = topMargin + 5;
                            }

                            const overhead = page.hasLabel ? labelH : 0;
                            const segH = page.lines.length * lineH + overhead + 4;

                            // Draw background first
                            pdf.setFillColor(bg[0], bg[1], bg[2]);
                            pdf.roundedRect(margin, currentY - 2, contentWidth, segH, 1.5, 1.5, 'F');
                            pdf.setFillColor(accent[0], accent[1], accent[2]);
                            pdf.rect(margin, currentY - 2, 1.2, segH, 'F');

                            // Label on first page
                            if (page.hasLabel) {
                                pdf.setFont(textFont, 'bold');
                                pdf.setFontSize(9);
                                pdf.setTextColor(accent[0], accent[1], accent[2]);
                                pdf.text(isWarning ? 'Warning' : 'Note', margin + 5, currentY + 2);
                                currentY += labelH;
                            }

                            // Text
                            pdf.setFont(textFont, 'normal');
                            pdf.setFontSize(9);
                            pdf.setTextColor(40, 40, 40);
                            page.lines.forEach(line => {
                                pdf.text(line, margin + 5, currentY);
                                currentY += lineH;
                            });
                            currentY += 4;
                        });
                        currentY += 3;
                    }
                }
            });

            currentY += 5; // Space between sections
        });

        // ============================================================
        // REFERENCES PAGE
        // ============================================================
        pdf.addPage();
        currentY = topMargin + 5;

        pdf.setFillColor(26, 54, 93);
        pdf.rect(margin, currentY - 5, 1.2, 12, 'F');
        pdf.setFont(textFont, 'bold');
        pdf.setFontSize(16);
        pdf.setTextColor(26, 54, 93);
        pdf.text('References', margin + 4, currentY + 3);
        currentY += 14;

        pdf.setDrawColor(180, 150, 60);
        pdf.setLineWidth(0.4);
        pdf.line(margin, currentY, pageWidth - margin, currentY);
        currentY += 10;

        const references = courseInfo.references;

        pdf.setFont(textFont, 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(30, 30, 30);
        
        references.forEach((ref, i) => {
            const lines = pdf.splitTextToSize(`${i + 1}. ${ref}`, contentWidth - 5);
            lines.forEach(line => {
                pdf.text(line, margin + 3, currentY);
                currentY += 5;
            });
            currentY += 3;
        });

        // ============================================================
        // HEADERS & PAGE NUMBERS (skip cover)
        // ============================================================
        const totalPages = pdf.internal.getNumberOfPages();
        for (let i = 2; i <= totalPages; i++) {
            pdf.setPage(i);

            // Running header
            pdf.setFont(textFont, 'normal');
            pdf.setFontSize(8);
            pdf.setTextColor(120, 120, 120);
            pdf.text(courseInfo.footerLabel, margin, 12);
            pdf.text('Lesson ' + lessonData.number + ': ' + lessonData.title, pageWidth - margin, 12, { align: 'right' });
            pdf.setDrawColor(200, 200, 200);
            pdf.setLineWidth(0.2);
            pdf.line(margin, 14, pageWidth - margin, 14);

            // Footer separator
            pdf.setDrawColor(180, 180, 180);
            pdf.setLineWidth(0.3);
            pdf.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

            // Footer text
            pdf.setFont(textFont, 'normal');
            pdf.setFontSize(8);
            pdf.setTextColor(120, 120, 120);
            pdf.text('HCCCI \u2022 College of Computer Studies', margin, pageHeight - 10);
            pdf.text(`Page ${i - 1} of ${totalPages - 1}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
        }

        // Save
        pdf.save(lessonData.filename);
        console.log('PDF saved! Pages:', totalPages);

    } catch (error) {
        console.error('PDF Error:', error);
        alert('Error: ' + error.message);
    } finally {
        button.innerHTML = originalText;
        button.disabled = false;
    }
}
