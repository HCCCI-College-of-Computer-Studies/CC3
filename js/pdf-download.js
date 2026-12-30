// ============================================================
// UNIVERSITY-STANDARD PDF GENERATION FUNCTION
// Uses jsPDF direct text rendering for sharp, small PDFs
// ============================================================

const pdfDownloadScript = document.currentScript || Array.from(document.scripts).find(s => /(?:^|\/)js\/pdf-download\.js(?:\?|$)/.test(s.src));
const pdfAssetBase = new URL('../assets/', pdfDownloadScript ? pdfDownloadScript.src : new URL('js/pdf-download.js', document.baseURI).href).href;
const pdfFonts = [
        ['SegoeUI.ttf', 'SegoeUI', 'normal'],
        ['SegoeUI-Bold.ttf', 'SegoeUI', 'bold'],
        ['SegoeUI-Italic.ttf', 'SegoeUI', 'italic'],
        ['SegoeUI-BoldItalic.ttf', 'SegoeUI', 'bolditalic'],
        ['Consolas.ttf', 'Consolas', 'normal'],
        ['Consolas-Bold.ttf', 'Consolas', 'bold']
];
let pdfLibraryPromise;
let pdfFontPromise;
let pdfFontData;
let lessonPdfDownloadPromise;

function loadPdfLibrary() {
    if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf);
    if (!pdfLibraryPromise) {
        pdfLibraryPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            const timer = setTimeout(() => finish(new Error('PDF library loading timed out. Please try again.')), 30000);
            function finish(error) {
                clearTimeout(timer);
                script.onload = null;
                script.onerror = null;
                if (error) {
                    script.remove();
                    reject(error);
                } else {
                    resolve(window.jspdf);
                }
            }
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            script.async = true;
            script.onload = () => finish(window.jspdf?.jsPDF ? null : new Error('PDF library was not available. Please try again.'));
            script.onerror = () => finish(new Error('Unable to load the PDF library. Check your connection and try again.'));
            document.head.appendChild(script);
        }).catch(error => {
            pdfLibraryPromise = undefined;
            throw error;
        });
    }
    return pdfLibraryPromise;
}

function loadPdfFontData() {
    if (pdfFontData) return Promise.resolve(pdfFontData);
    if (pdfFontPromise) return pdfFontPromise;

    function arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        const chunkSize = 0x8000;
        let binary = '';

        for (let i = 0; i < bytes.length; i += chunkSize) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
        }

        return btoa(binary);
    }

    if (pdfFonts.every(([name]) => typeof window.PDF_UNICODE_FONTS?.[name] === 'string' && window.PDF_UNICODE_FONTS[name].length > 0)) {
        pdfFontData = window.PDF_UNICODE_FONTS;
        return Promise.resolve(pdfFontData);
    }
    pdfFontPromise = Promise.all(pdfFonts.map(async ([name]) => {
        const response = await fetch(new URL('fonts/' + name, pdfAssetBase).href);
        if (!response.ok) throw new Error(`Unable to load PDF font: ${name}. Please try again.`);
        const data = await response.arrayBuffer();
        if (!data.byteLength) throw new Error(`PDF font is empty: ${name}. Please try again.`);
        return [name, arrayBufferToBase64(data)];
    })).then(entries => {
        // Publish only a complete font set; failed loads remain retryable.
        pdfFontData = Object.fromEntries(entries);
        return pdfFontData;
    }).catch(error => {
        pdfFontPromise = undefined;
        throw error;
    });
    return pdfFontPromise;
}

async function registerUnicodePdfFonts(pdf) {
    const data = await loadPdfFontData();
    for (const [fileName, family, style] of pdfFonts) {
        pdf.addFileToVFS(fileName, data[fileName]);
        pdf.addFont(fileName, family, style);
    }
}

function downloadLessonAsPDF(buttonOrEvent) {
    if (lessonPdfDownloadPromise) return lessonPdfDownloadPromise;
    const candidate = buttonOrEvent?.currentTarget || buttonOrEvent?.target || buttonOrEvent;
    const button = candidate?.closest?.('button') || document.querySelector('button[onclick*="downloadLessonAsPDF"]');
    const originalText = button?.innerHTML;
    const originalDisabled = button?.disabled;
    if (button) {
        button.textContent = 'Generating PDF...';
        button.disabled = true;
        button.setAttribute('aria-busy', 'true');
    }
    lessonPdfDownloadPromise = generateLessonPDF().catch(error => {
        console.error('PDF Error:', error);
        alert('Unable to download PDF: ' + error.message);
        return false;
    }).finally(() => {
        if (button) {
            button.innerHTML = originalText;
            button.disabled = originalDisabled;
            button.removeAttribute('aria-busy');
        }
        lessonPdfDownloadPromise = undefined;
    });
    return lessonPdfDownloadPromise;
}

async function generateLessonPDF() {
    // Extract lesson metadata from the page
    const lessonBadge = document.querySelector('.lesson-badge');
    const lessonTitle = document.querySelector('.lesson-hero h2');
    const lessonDesc = document.querySelector('.lesson-hero p');
    
    function getCourseInfo() {
        const pageTitle = document.title || '';
        const path = window.location.pathname || '';
        const isCC3 = /cc3-/i.test(path) || /\bCC\s*3\b/i.test(pageTitle);
        const isIM1 = /im1-/i.test(path) || /\bIM\s*1\b/i.test(pageTitle);
        const isPF1 = /pf1-/i.test(path) || /\bPF\s*1\b/i.test(pageTitle) || /Object-Oriented Programming/i.test(pageTitle);
        const isIPT1 = /ipt1-/i.test(path) || /\bIPT\s*1\b/i.test(pageTitle) || /Integrative Programming and Technologies 1/i.test(pageTitle);
        const isCC2 = /cc2-/i.test(path) || /CC2 Computer Programming 1/i.test(pageTitle);
        const isNET1 = /net1-/i.test(path) || /\bNET\s*1\b/i.test(pageTitle);
        const isPD3 = /pd3-/i.test(path) || /\bPD\s*3\b/i.test(pageTitle);
        const isPD4 = /pd4-/i.test(path) || /\bPD\s*4\b/i.test(pageTitle);

        if (isPD3) {
            return {
                coverLabel: 'PD 3 - Cloud Networking',
                footerLabel: 'PD 3: Cloud Networking',
                semester: 'Second',
                references: [
                    'Looper, J., & Yu, D. (2023). The Illustrated AWS Cloud: A Guide to Help You on Your Cloud Practitioner Journey. Wiley.',
                    'McConnaughy, T., McNutt, S., & Miles, C. (2025). AWS Certified Advanced Networking \u2013 Specialty (ANS-C01) Certification Guide. Packt.',
                    'Mell, P., & Grance, T. (2011). The NIST Definition of Cloud Computing. NIST SP 800-145. https://doi.org/10.6028/NIST.SP.800-145',
                    'Fuller, V., & Li, T. (2006). Classless Inter-domain Routing (CIDR). RFC 4632. https://www.rfc-editor.org/rfc/rfc4632',
                    'Amazon Web Services. (n.d.). Amazon VPC User Guide. https://docs.aws.amazon.com/vpc/latest/userguide/',
                    'Mockapetris, P. (1987). Domain names \u2013 concepts and facilities. RFC 1034. https://www.rfc-editor.org/rfc/rfc1034',
                    'Amazon Web Services. (n.d.). Reliability Pillar \u2013 AWS Well-Architected Framework. https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/'
                ]
            };
        }

        if (isPD4) {
            return {
                coverLabel: 'PD 4 - UI and UX Design 1',
                footerLabel: 'PD 4: UI and UX Design 1',
                semester: 'Second',
                references: [
                    'Wells, M. (2023). User Experience Design: An Introduction to Creating Interactive Digital Spaces. Laurence King.',
                    'Kaur, S. (2024). Ultimate UI/UX Design for Professionals. Orange Education.',
                    'Sharma, A. (2025). Ultimate Figma for UI/UX Design. Orange Education.',
                    'Rajagopal. (2026). Humanizing Digital Experience. Business Expert Press.',
                    'R\u00e5dahl, A., R\u00e5dahl Benz, A., & Benz, E. (2021). Winning the Game with UX Design & CRO. R\u00c5DAHL.',
                    'W3C. (n.d.). Web Content Accessibility Guidelines (WCAG) 2.2. https://www.w3.org/TR/WCAG22/',
                    'Figma Learn. (n.d.). Design, components, Auto Layout and prototyping tutorials. https://help.figma.com/'
                ]
            };
        }

        if (isIM1) {
            return {
                coverLabel: 'IM 1 - Fundamentals of Database Systems',
                footerLabel: 'IM 1: Fundamentals of Database Systems',
                references: [
                    'HCCCI. (2026). IM1: Fundamentals of Database Systems Course Syllabus, A.Y. 2026-2027.',
                    'Oracle Corporation. (n.d.). MySQL 8.4 Reference Manual. https://dev.mysql.com/doc/refman/8.4/en/',
                    'SQLite Consortium. (n.d.). SQLite Documentation. https://www.sqlite.org/docs.html',
                    'Python Software Foundation. (n.d.). sqlite3: DB-API 2.0 interface for SQLite databases. https://docs.python.org/3/library/sqlite3.html'
                ]
            };
        }

        if (isCC3) {
            return {
                coverLabel: 'CC 3 - Computer Programming 2',
                footerLabel: 'CC 3: Computer Programming 2',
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

        if (isNET1) {
            return {
                coverLabel: 'NET 1 - Networking 1',
                footerLabel: 'NET 1: Networking 1',
                references: [
                    'Cisco Networking Academy. Introduction to Networks (ITN) Companion Guide. Cisco Press.',
                    'Kurose, J. F., & Ross, K. W. (2020). Computer Networking: A Top-Down Approach (8th ed.). Pearson.',
                    'Lammle, T. (2020). CCNA Certification Study Guide: Volume 2. Sybex.',
                    'RFC Editor. Internet Engineering Task Force (IETF) Standards. https://www.rfc-editor.org/'
                ]
            };
        }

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

    {
        const [library] = await Promise.all([loadPdfLibrary(), loadPdfFontData()]);
        const { jsPDF } = library;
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
            const codeLines = code.replace(/\r\n?/g, '\n').split('\n');
            while (codeLines.length && !codeLines[0].trim()) codeLines.shift();
            while (codeLines.length && !codeLines[codeLines.length - 1].trim()) codeLines.pop();
            if (!codeLines.length) return;
            const lineH = 3.5;
            const padding = 3;
            pdf.setFont(codeFont, 'normal');
            pdf.setFontSize(7.5);
            const gutterWidth = Math.max(8, pdf.getTextWidth(String(codeLines.length)) + 4);
            const maxWidth = contentWidth - gutterWidth - padding * 2;
            const visualLines = [];
            codeLines.forEach((line, i) => {
                // Wrap by measured glyph width without dropping spaces or Unicode characters.
                const characters = Array.from(line.replace(/\t/g, '    '));
                let offset = 0;
                do {
                    let low = 1;
                    let high = characters.length - offset;
                    let count = 0;
                    while (low <= high) {
                        const middle = Math.floor((low + high) / 2);
                        if (pdf.getTextWidth(characters.slice(offset, offset + middle).join('')) <= maxWidth) {
                            count = middle;
                            low = middle + 1;
                        } else {
                            high = middle - 1;
                        }
                    }
                    count = Math.max(1, count);
                    visualLines.push({ text: characters.slice(offset, offset + count).join(''), number: offset ? '>' : String(i + 1) });
                    offset += count;
                } while (offset < characters.length);
            });

            let offset = 0;
            while (offset < visualLines.length) {
                pdf.setFont(textFont, 'bold');
                pdf.setFontSize(7.5);
                const labelLines = label ? pdf.splitTextToSize(label + (offset ? ' (continued)' : ''), contentWidth - 8) : [];
                const labelH = labelLines.length ? labelLines.length * lineH + 3 : 0;
                checkPageBreak(labelH + padding * 2 + lineH * Math.min(3, visualLines.length - offset));
                const count = Math.min(visualLines.length - offset, Math.floor((pageHeight - bottomMargin - currentY - labelH - padding * 2) / lineH));
                const bodyTop = currentY + labelH;
                const bodyH = count * lineH + padding * 2;
                if (labelLines.length) {
                    pdf.setFillColor(35, 39, 55);
                    pdf.rect(margin, currentY, contentWidth, labelH, 'F');
                    pdf.setTextColor(180, 185, 200);
                    labelLines.forEach((line, i) => pdf.text(line, margin + 4, currentY + 3.5 + i * lineH));
                }
                pdf.setFillColor(30, 30, 46);
                pdf.rect(margin, bodyTop, contentWidth, bodyH, 'F');
                pdf.setFont(codeFont, 'normal');
                pdf.setFontSize(7.5);
                visualLines.slice(offset, offset + count).forEach((line, i) => {
                    const y = bodyTop + padding + lineH * 0.75 + i * lineH;
                    pdf.setTextColor(140, 150, 170);
                    pdf.text(line.number, margin + gutterWidth - 1, y, { align: 'right' });
                    pdf.setTextColor(205, 214, 244);
                    pdf.text(line.text, margin + gutterWidth + padding, y);
                });
                currentY = bodyTop + bodyH;
                offset += count;
                if (offset < visualLines.length) {
                    pdf.addPage();
                    currentY = topMargin;
                }
            }
            currentY += 5;
        }

        // Helper: Add section header
        function addSectionHeader(title, extraRoom = 0) {
            // Require room for header + at least some following content
            checkPageBreak(50 + extraRoom);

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
            
            lines.forEach((line, i) => {
                checkPageBreak(lineHeight + 2);
                if (i === 0) pdf.text('•', bulletX, currentY);
                pdf.text(line, textX, currentY);
                currentY += lineHeight;
            });
            currentY += 1;
        }

        function addList(list, depth = 0) {
            const items = Array.from(list.children).filter(child => child.tagName === 'LI');
            items.forEach((item, index) => {
                const copy = item.cloneNode(true);
                copy.querySelectorAll('ul, ol').forEach(nested => nested.remove());
                const text = copy.textContent.trim();
                if (list.tagName === 'OL') {
                    const start = Number(list.getAttribute('start')) || 1;
                    addText(`${start + index}. ${text}`, 10, 'normal', [0, 0, 0], depth * 5 + 3);
                } else {
                    addBullet(text, depth * 5);
                }
                Array.from(item.querySelectorAll('ul, ol')).filter(nested => nested.parentElement.closest('ul, ol') === list).forEach(nested => addList(nested, depth + 1));
            });
            currentY += 2;
        }

        function addTable(table) {
            const rows = Array.from(table.querySelectorAll('tr')).filter(row => row.closest('table') === table);
            if (!rows.length) return;
            const rowCells = row => Array.from(row.children).filter(cell => cell.tagName === 'TD' || cell.tagName === 'TH');
            const columns = Math.max(...rows.map(row => rowCells(row).reduce((sum, cell) => sum + (cell.colSpan || 1), 0)));
            if (!columns) return;
            const lineH = 3.5;
            const padding = 2;
            const bottom = pageHeight - bottomMargin;
            const minRowH = lineH + padding * 2;
            const colWidth = contentWidth / columns;
            let seenData = false;
            const wrapped = rows.map(row => {
                const sourceCells = rowCells(row);
                const header = !seenData && sourceCells.every(cell => cell.tagName === 'TH');
                if (!header) seenData = true;
                pdf.setFont(textFont, header ? 'bold' : 'normal');
                pdf.setFontSize(9);
                let column = 0;
                const cells = sourceCells.map(cell => {
                    const span = cell.colSpan || 1;
                    const wrappedCell = {
                        x: margin + column * colWidth,
                        width: span * colWidth,
                        lines: pdf.splitTextToSize(cell.textContent.trim(), span * colWidth - padding * 2)
                    };
                    column += span;
                    return wrappedCell;
                });
                const lines = Math.max(1, ...cells.map(cell => cell.lines.length));
                return { cells, lines, header, height: lines * lineH + padding * 2 };
            });
            const headers = wrapped.filter(row => row.header);
            const headerH = headers.reduce((sum, row) => sum + row.height, 0);
            // Unusually tall headers are split once instead of repeated endlessly.
            const repeatHeaders = headerH + minRowH <= bottom - topMargin;

            function drawSegment(row, offset, count) {
                const height = count * lineH + padding * 2;
                pdf.setFont(textFont, row.header ? 'bold' : 'normal');
                pdf.setFontSize(9);
                pdf.setTextColor(0, 0, 0);
                if (row.header) {
                    pdf.setFillColor(230, 240, 255);
                    pdf.rect(margin, currentY, contentWidth, height, 'F');
                }
                pdf.setDrawColor(190, 195, 205);
                pdf.setLineWidth(0.2);
                pdf.rect(margin, currentY, contentWidth, height);
                row.cells.forEach((cell, index) => {
                    if (index) pdf.line(cell.x, currentY, cell.x, currentY + height);
                    cell.lines.slice(offset, offset + count).forEach((line, i) => {
                        pdf.text(line, cell.x + padding, currentY + padding + lineH * 0.75 + i * lineH);
                    });
                });
                currentY += height;
            }

            function nextTablePage(withHeaders) {
                pdf.addPage();
                currentY = topMargin;
                if (withHeaders && repeatHeaders) headers.forEach(row => drawSegment(row, 0, row.lines));
            }

            if (repeatHeaders) checkPageBreak(headerH + minRowH);
            wrapped.forEach(row => {
                const pageCapacity = bottom - topMargin - (!row.header && repeatHeaders ? headerH : 0);
                if (row.height <= pageCapacity && currentY + row.height > bottom) nextTablePage(!row.header);
                let offset = 0;
                while (offset < row.lines) {
                    const availableLines = Math.floor((bottom - currentY - padding * 2) / lineH);
                    if (availableLines < 1) {
                        nextTablePage(!row.header);
                        continue;
                    }
                    const count = Math.min(row.lines - offset, availableLines);
                    drawSegment(row, offset, count);
                    offset += count;
                    if (offset < row.lines) nextTablePage(!row.header);
                }
            });
            currentY += 5;
        }

        function addNote(text, isWarning) {
            const accent = isWarning ? [200, 50, 50] : [26, 54, 93];
            const bg = isWarning ? [255, 248, 248] : [243, 246, 252];
            const lineH = 4.2;
            const labelH = 6;
            const padding = 3;
            pdf.setFont(textFont, 'normal');
            pdf.setFontSize(9);
            const lines = text.split('\n').filter(line => line.trim()).flatMap(line => pdf.splitTextToSize(line.trimEnd(), contentWidth - 12));
            let offset = 0;
            while (offset < lines.length) {
                checkPageBreak(labelH + padding * 2 + lineH);
                const count = Math.min(lines.length - offset, Math.floor((pageHeight - bottomMargin - currentY - labelH - padding * 2) / lineH));
                const height = labelH + padding * 2 + count * lineH;
                pdf.setFillColor(...bg);
                pdf.roundedRect(margin, currentY, contentWidth, height, 1.5, 1.5, 'F');
                pdf.setFillColor(...accent);
                pdf.rect(margin, currentY, 1.2, height, 'F');
                pdf.setFont(textFont, 'bold');
                pdf.setFontSize(9);
                pdf.setTextColor(...accent);
                pdf.text((isWarning ? 'Warning' : 'Note') + (offset ? ' (continued)' : ''), margin + 5, currentY + 5);
                pdf.setFont(textFont, 'normal');
                pdf.setTextColor(40, 40, 40);
                lines.slice(offset, offset + count).forEach((line, i) => pdf.text(line, margin + 5, currentY + labelH + padding + lineH * 0.75 + i * lineH));
                currentY += height;
                offset += count;
                if (offset < lines.length) {
                    pdf.addPage();
                    currentY = topMargin;
                }
            }
            currentY += 5;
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
                logoImg.src = new URL('logo/HCCCI-Logo.png', pdfAssetBase).href;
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
        pdf.text('Academic Year 2026\u20132027  |  ' + (courseInfo.semester || 'First') + ' Semester', pageWidth / 2, 228, { align: 'center' });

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
            const elements = section.querySelectorAll('p, h4, ul, ol, .code-example, table, .info-box, .warning-box');
            if (h3) {
                // A leading h4 needs its own keep-together room (45mm) after the header.
                addSectionHeader(h3.textContent.trim(), elements[0]?.tagName === 'H4' ? 12 : 0);
            }

            // Process content elements
            elements.forEach(el => {
                // Skip if inside interactive section
                if (el.closest('.try-it-section, .predict-output, .interactive-section')) return;
                if (el.closest('.section-card') !== section) return;
                // Containers own their descendants; render each content unit once.
                if (el.parentElement?.closest('p, ul, ol, .code-example, table, .info-box, .warning-box')) return;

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
                    addList(el);
                }
                else if (el.classList.contains('code-example')) {
                    const label = el.querySelector('.code-label');
                    const pre = el.querySelector('pre');
                    if (pre) {
                        // Get code from .line-numbers-content if line numbers were added, else from pre directly
                        const codeEl = pre.querySelector('.line-numbers-content') || pre.querySelector('code') || pre;
                        const code = codeEl.textContent;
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
                    addTable(el);
                }
                else if (el.classList.contains('info-box') || el.classList.contains('warning-box')) {
                    addNote(el.innerText.trim(), el.classList.contains('warning-box'));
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

        return { filename: lessonData.filename, pages: totalPages };
    }
}
