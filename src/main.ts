import './style.css'

// -- Elements --
const unixInput = document.getElementById('unix-input') as HTMLInputElement;
const offsetInput = document.getElementById('offset-input') as HTMLInputElement;
const dateOutputLocal = document.getElementById('date-output-local') as HTMLSpanElement;
const dateOutputUtc = document.getElementById('date-output-utc') as HTMLSpanElement;

const dateInput = document.getElementById('date-input') as HTMLInputElement;
const unixOutput = document.getElementById('unix-output') as HTMLSpanElement;

const secondsInput = document.getElementById('seconds-input') as HTMLInputElement;
const durationOutput = document.getElementById('duration-output') as HTMLSpanElement;

// -- Logic --

/**
 * Unix Timestamp -> Date
 */
function updateUnixToDate() {
    const unixVal = parseFloat(unixInput.value);
    const offset = parseFloat(offsetInput.value) || 0;

    if (isNaN(unixVal)) {
        dateOutputLocal.textContent = '---';
        dateOutputUtc.textContent = '---';
        return;
    }

    const d = new Date(unixVal * 1000);

    // Local (with specified offset)
    // getTimezoneOffset returns minutes from UTC, so we subtract it to get UTC, then add our custom offset.
    // Actually, Date object is always UTC internally. 
    // We can just format it manually or use a trick.

    // UTC formatting
    dateOutputUtc.textContent = d.toUTCString();

    // Offset formatting
    const offsetMs = offset * 60 * 60 * 1000;
    const localD = new Date(d.getTime() + offsetMs);

    // Format localD as YYYY-MM-DD HH:mm:ss
    const pad = (n: number) => n.toString().padStart(2, '0');
    const year = localD.getUTCFullYear();
    const month = pad(localD.getUTCMonth() + 1);
    const day = pad(localD.getUTCDate());
    const hours = pad(localD.getUTCHours());
    const mins = pad(localD.getUTCMinutes());
    const secs = pad(localD.getUTCSeconds());

    const sign = offset >= 0 ? '+' : '';
    dateOutputLocal.textContent = `${year}-${month}-${day} ${hours}:${mins}:${secs} (UTC${sign}${offset})`;
}

/**
 * Date -> Unix Timestamp
 */
function updateDateToUnix() {
    const dateVal = dateInput.value;
    if (!dateVal) {
        unixOutput.textContent = '---';
        return;
    }

    const d = new Date(dateVal);
    const unix = Math.floor(d.getTime() / 1000);

    if (isNaN(unix)) {
        unixOutput.textContent = '---';
    } else {
        unixOutput.textContent = unix.toString();
    }
}

/**
 * Duration Converter
 */
function updateDuration() {
    const seconds = parseInt(secondsInput.value);
    if (isNaN(seconds)) {
        durationOutput.textContent = '---';
        return;
    }

    const absSecs = Math.abs(seconds);
    const h = Math.floor(absSecs / 3600);
    const m = Math.floor((absSecs % 3600) / 60);
    const s = absSecs % 60;

    const sign = seconds < 0 ? '-' : '';
    const result = [];
    if (h > 0) result.push(`${h} hour${h > 1 ? 's' : ''}`);
    if (m > 0) result.push(`${m} minute${m > 1 ? 's' : ''}`);
    if (s > 0 || result.length === 0) result.push(`${s} second${s !== 1 ? 's' : ''}`);

    durationOutput.textContent = sign + result.join(' ');
}

// -- Listeners --

unixInput.addEventListener('input', updateUnixToDate);
offsetInput.addEventListener('input', updateUnixToDate);
dateInput.addEventListener('input', updateDateToUnix);
secondsInput.addEventListener('input', updateDuration);

// Set current time as default
const now = new Date();
unixInput.value = Math.floor(now.getTime() / 1000).toString();

// To fill datetime-local input, we need YYYY-MM-DDTHH:mm format in local time
const localNow = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
dateInput.value = localNow.toISOString().slice(0, 16);

// Initial run
updateUnixToDate();
updateDateToUnix();
updateDuration();
