const https = require('https');
const fs = require('fs');
const path = require('path');

const SUPPORTED_RATIOS = new Set([
    "1:1",
    "3:4",
    "4:3",
    "9:16",
    "16:9",
    "2:3",
    "3:2",
    "9:19.5",
    "19.5:9",
    "9:20",
    "20:9",
    "1:2",
    "2:1",
    "auto",
]);

function getArgValue(flag) {
    const idx = process.argv.indexOf(flag);
    if (idx !== -1 && process.argv[idx + 1]) {
        return process.argv[idx + 1];
    }
    const withEq = process.argv.find((arg) => arg.startsWith(flag + '='));
    if (withEq) {
        return withEq.split('=').slice(1).join('=');
    }
    return null;
}

const prompt = getArgValue('--prompt');
const ratio = getArgValue('--ratio') || "1:1";

if (!prompt) {
    console.error('Missing required --prompt. Example: --prompt "A black cat"');
    process.exit(1);
}

if (!SUPPORTED_RATIOS.has(ratio)) {
    console.error(`Unsupported --ratio: ${ratio}. Supported: ${[...SUPPORTED_RATIOS].join(', ')}`);
    process.exit(1);
}

function readApiKey() {
    if (process.env.XAI_API_KEY) return process.env.XAI_API_KEY.trim();

    const envPath = path.join(process.env.HOME || '', '.openclaw', '.env');
    try {
        const envContent = fs.readFileSync(envPath, 'utf8');
        const match = envContent.match(/^XAI_API_KEY=(.*)$/m);
        if (match && match[1]) {
            return match[1].trim();
        }
    } catch (e) {
        // ignore
    }
    return '';
}

const apiKey = readApiKey();
if (!apiKey) {
    console.error('Missing XAI_API_KEY. Set env var or add to ~/.openclaw/.env');
    process.exit(1);
}

const data = JSON.stringify({
    prompt: prompt,
    model: "grok-imagine-image",
    aspect_ratio: ratio,
    response_format: "url",
    n: 1,
});

const options = {
    hostname: 'api.x.ai',
    port: 443,
    path: '/v1/images/generations',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(data),
    },
};

const req = https.request(options, (res) => {
    let responseBody = '';
    res.on('data', (d) => {
        responseBody += d;
    });
    res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
            console.error(`HTTP ${res.statusCode}: ${responseBody}`);
            process.exit(1);
        }

        try {
            const parsed = JSON.parse(responseBody);
            const url = parsed?.data?.[0]?.url;
            if (url) {
                process.stdout.write(url);
                return;
            }
        } catch (e) {
            // fall through to raw output
        }

        process.stdout.write(responseBody);
    });
});

req.on('error', (error) => {
    process.stderr.write(JSON.stringify(error));
    process.exit(1);
});

req.write(data);
req.end();
