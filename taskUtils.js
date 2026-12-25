// Pure utility and task logic functions.
// No DOM interaction — safe to import in tests.

export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

export function createTask(text, priority = 'medium', dueDate = null) {
    return {
        id: generateId(),
        text: text.trim(),
        completed: false,
        priority,
        dueDate,
        createdAt: new Date().toISOString(),
    };
}

const PRIORITIES = ['low', 'medium', 'high'];

/**
 * Rebuild a task from untrusted JSON (an imported file or localStorage), keeping only
 * known fields with safe values. Returns null when there is no usable text.
 */
export function normalizeTask(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.text !== 'string' || !raw.text.trim()) {
        return null;
    }
    const validDate =
        typeof raw.dueDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate) &&
        !Number.isNaN(Date.parse(raw.dueDate));
    return {
        id: typeof raw.id === 'string' && /^[\w-]{1,64}$/.test(raw.id) ? raw.id : generateId(),
        text: raw.text.trim().slice(0, 100),
        completed: raw.completed === true,
        priority: PRIORITIES.includes(raw.priority) ? raw.priority : 'medium',
        dueDate: validDate ? raw.dueDate : null,
        createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    };
}

export function filterTasks(tasks, filter, query) {
    let filtered;
    switch (filter) {
        case 'active':
            filtered = tasks.filter((t) => !t.completed);
            break;
        case 'completed':
            filtered = tasks.filter((t) => t.completed);
            break;
        default:
            filtered = [...tasks];
    }
    if (query) {
        const q = query.toLowerCase();
        filtered = filtered.filter((t) => t.text.toLowerCase().includes(q));
    }
    return filtered;
}

export function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function escapeAttr(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

export function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightSearch(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return text.replace(regex, '<mark class="search-highlight">$1</mark>');
}

export function formatDueDate(dateString) {
    if (!dateString) return null;
    // Append time to avoid timezone shift when parsing date-only strings
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function isOverdue(dateString) {
    if (!dateString) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateString + 'T00:00:00');
    return due < today;
}
