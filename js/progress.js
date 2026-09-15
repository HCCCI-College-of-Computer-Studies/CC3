/* Local, explicitly recorded lesson completion. No account or assessment claims. */
(function (root) {
    const KEY = 'ccs.progress.v1';
    function createStore(courses, storage) {
        const empty = () => ({ version: 1, courses: {} });
        const known = new Map(courses.map(c => [c.id, new Set(c.lessons.map(l => l.id))]));
        function validate(value) {
            const state = empty();
            if (!value || value.version !== 1 || !value.courses || typeof value.courses !== 'object') return state;
            for (const [id, lessons] of known) {
                const saved = value.courses[id];
                state.courses[id] = Array.isArray(saved) ? [...new Set(saved.filter(l => lessons.has(l)))] : [];
            }
            return state;
        }
        let state = empty();
        let persistent = Boolean(storage);
        try {
            const saved = storage?.getItem(KEY);
            if (saved !== null && saved !== undefined) state = validate(JSON.parse(saved));
            else {
                const legacy = JSON.parse(storage?.getItem('completedLessons') || '[]');
                state = validate({ version: 1, courses: { programming2: legacy } });
                if (state.courses.programming2?.length) storage.setItem(KEY, JSON.stringify(state));
            }
        } catch (_) { state = validate(state); persistent = false; }
        return {
            isComplete(courseId, lessonId) { return (state.courses[courseId] || []).includes(lessonId); },
            setComplete(courseId, lessonId, complete) {
                if (!known.get(courseId)?.has(lessonId)) return false;
                const ids = new Set(state.courses[courseId] || []);
                if (complete) ids.add(lessonId); else ids.delete(lessonId);
                state.courses[courseId] = [...ids];
                try { if (!storage) throw new Error('Storage unavailable'); storage.setItem(KEY, JSON.stringify(state)); persistent = true; }
                catch (_) { persistent = false; }
                return true;
            },
            summary(courseId) {
                const total = known.get(courseId)?.size || 0;
                const completed = (state.courses[courseId] || []).length;
                return { total, completed, percent: total ? Math.min(100, Math.round(completed / total * 100)) : 0 };
            },
            get persistent() { return persistent; }
        };
    }
    if (typeof module === 'object' && module.exports) { module.exports = { KEY, createStore }; return; }
    root.CCSProgress = { KEY, createStore };
    document.addEventListener('DOMContentLoaded', () => {
        const courses = root.CCSCourses || [];
        let storage;
        try { storage = root.localStorage; } catch (_) { storage = null; }
        const store = createStore(courses, storage);
        const registryScript = [...document.scripts].find(s => /\/js\/courses\.js(?:\?|$)/.test(s.src));
        const base = new URL('../', registryScript?.src || location.href);
        const pagePath = decodeURIComponent(location.pathname).slice(base.pathname.length);
        const course = courses.find(c => c.lessons.some(l => l.path === pagePath));
        const lesson = course?.lessons.find(l => l.path === pagePath);
        let button, status;
        function render() {
            for (const c of courses) {
                const summary = store.summary(c.id);
                document.querySelectorAll(`[data-course-id="${c.id}"]`).forEach(card => {
                    const percent = card.querySelector('.progress-percent');
                    const fill = card.querySelector('.progress-bar-fill');
                    if (percent) percent.textContent = summary.percent + '%';
                    if (fill) fill.style.width = summary.percent + '%';
                });
            }
            const summary = store.summary('programming2');
            const percent = document.querySelector('.progress-circle .percent');
            const circle = document.querySelector('.progress-circle .progress-fill');
            const count = document.querySelector('[data-completion-count]');
            if (percent) percent.textContent = summary.percent + '%';
            if (circle) circle.style.strokeDashoffset = String(2 * Math.PI * 45 * (1 - summary.percent / 100));
            if (count) count.textContent = `${summary.completed} / ${summary.total}`;
            if (button) {
                const done = store.isComplete(course.id, lesson.id);
                button.textContent = done ? 'Mark incomplete' : 'Mark complete';
                button.setAttribute('aria-pressed', String(done));
                status.textContent = (done ? 'Lesson marked complete. ' : 'Lesson not yet marked complete. ') +
                    (store.persistent ? 'Progress is saved in this browser.' : 'Progress is available for this page session; browser storage is unavailable.');
            }
            document.querySelectorAll('a[data-progress-lesson]').forEach(link => {
                const done = store.isComplete(link.dataset.progressCourse, link.dataset.progressLesson);
                link.querySelector('.lesson-complete-status')?.remove();
                if (done) { const tag = document.createElement('span'); tag.className = 'lesson-complete-status'; tag.textContent = ' — Complete'; link.appendChild(tag); }
            });
        }
        if (course && lesson) {
            const section = document.createElement('section');
            section.className = 'lesson-completion section-container';
            section.setAttribute('aria-label', 'Lesson completion');
            const heading = document.createElement('h2'); heading.textContent = 'Your lesson progress';
            button = document.createElement('button'); button.type = 'button'; button.className = 'btn btn-primary';
            status = document.createElement('p'); status.setAttribute('role', 'status');
            button.addEventListener('click', () => { store.setComplete(course.id, lesson.id, !store.isComplete(course.id, lesson.id)); render(); });
            section.append(heading, button, status); document.querySelector('main')?.appendChild(section);
        }
        for (const c of courses) for (const l of c.lessons) {
            document.querySelectorAll('main a[href]').forEach(link => {
                if (new URL(link.getAttribute('href'), location.href).href === new URL(l.path, base).href) {
                    link.dataset.progressCourse = c.id; link.dataset.progressLesson = l.id;
                }
            });
        }
        render();
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
