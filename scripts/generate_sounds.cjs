const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '../public/sounds');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// WAV Header Helper
function createWavHeader(dataLength, sampleRate = 44100, numChannels = 1, bitsPerSample = 16) {
    const buffer = Buffer.alloc(44);
    
    // RIFF chunk descriptor
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(36 + dataLength, 4); // ChunkSize
    buffer.write('WAVE', 8);
    
    // fmt sub-chunk
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
    buffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
    buffer.writeUInt16LE(numChannels, 22); // NumChannels
    buffer.writeUInt32LE(sampleRate, 24); // SampleRate
    buffer.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28); // ByteRate
    buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), 32); // BlockAlign
    buffer.writeUInt16LE(bitsPerSample, 34); // BitsPerSample
    
    // data sub-chunk
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataLength, 40); // Subchunk2Size
    
    return buffer;
}

// Sound Synthesis Helper
function generateTone(durationSeconds, type = 'sine', frequency = 440, volume = 0.5, sampleRate = 44100) {
    const numSamples = Math.floor(durationSeconds * sampleRate);
    const buffer = Buffer.alloc(numSamples * 2); // 16-bit = 2 bytes per sample
    
    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        let sample = 0;
        
        // Envelope (ADSR-like)
        let envelope = 1;
        const attackTime = 0.05;
        const releaseTime = 0.1;
        
        if (t < attackTime) {
            envelope = t / attackTime;
        } else if (t > durationSeconds - releaseTime) {
            envelope = (durationSeconds - t) / releaseTime;
        }
        
        // Waveform generation
        switch (type) {
            case 'sine':
                sample = Math.sin(2 * Math.PI * frequency * t);
                break;
            case 'square':
                sample = Math.sign(Math.sin(2 * Math.PI * frequency * t));
                break;
            case 'sawtooth':
                sample = 2 * (t * frequency - Math.floor(t * frequency + 0.5));
                break;
            case 'triangle':
                sample = 2 * Math.abs(2 * (t * frequency - Math.floor(t * frequency + 0.5))) - 1;
                break;
            case 'noise':
                sample = Math.random() * 2 - 1;
                break;
             case 'chirp': // Frequency sweep
                const f = frequency + (1000 * t); 
                sample = Math.sin(2 * Math.PI * f * t);
                break;
        }
        
        // Apply volume and envelope
        sample = sample * volume * envelope;
        
        // Clip
        sample = Math.max(-1, Math.min(1, sample));
        
        // Convert to 16-bit PCM
        const pcm = sample < 0 ? sample * 32768 : sample * 32767;
        buffer.writeInt16LE(Math.floor(pcm), i * 2);
    }
    
    return buffer;
}

// Generate complex sounds by mixing or sequencing
function generateSoundFile(filename, generatorFn) {
    const data = generatorFn();
    const header = createWavHeader(data.length);
    const fullBuffer = Buffer.concat([header, data]);
    fs.writeFileSync(path.join(OUTPUT_DIR, filename), fullBuffer);
    console.log(`Generated ${filename}`);
}

// --- Sound Definitions ---

// 1. Work End (Default): A pleasant chord
generateSoundFile('work-end.wav', () => {
    const duration = 1.5;
    const sr = 44100;
    const root = generateTone(duration, 'sine', 523.25, 0.3); // C5
    const third = generateTone(duration, 'sine', 659.25, 0.3); // E5
    const fifth = generateTone(duration, 'sine', 783.99, 0.3); // G5
    
    // Mix
    const buffer = Buffer.alloc(root.length);
    for (let i = 0; i < root.length; i += 2) {
        const val = (root.readInt16LE(i) + third.readInt16LE(i) + fifth.readInt16LE(i));
        // Soft clipping/Limiting
        const limited = Math.max(-32768, Math.min(32767, val));
        buffer.writeInt16LE(limited, i);
    }
    return buffer;
});

// 2. Gentle: Soft Bell
generateSoundFile('gentle-bell.wav', () => {
    return generateTone(2.0, 'sine', 440, 0.6);
});

// 3. Urgent: Alarm (Square wave pulsing)
generateSoundFile('urgent-alarm.wav', () => {
    const pulseDuration = 0.2;
    const gapDuration = 0.1;
    const pulses = 4;
    const tone = generateTone(pulseDuration, 'square', 880, 0.4);
    const gap = Buffer.alloc(Math.floor(gapDuration * 44100) * 2);
    
    const parts = [];
    for(let i=0; i<pulses; i++) {
        parts.push(tone);
        parts.push(gap);
    }
    return Buffer.concat(parts);
});

// 4. Nature: High pitch chirp/bell
generateSoundFile('nature-chime.wav', () => {
     // Simulate a wind chime with higher frequencies
     const d = 2.5;
     const f1 = generateTone(d, 'sine', 1567.98, 0.2); // G6
     const f2 = generateTone(d, 'sine', 1975.53, 0.2); // B6
     const buffer = Buffer.alloc(f1.length);
     for (let i = 0; i < f1.length; i += 2) {
         // Add some amplitude modulation (tremolo)
         const t = (i/2) / 44100;
         const mod = 0.8 + 0.2 * Math.sin(2 * Math.PI * 5 * t);
         
         let val = (f1.readInt16LE(i) + f2.readInt16LE(i)) * mod;
         buffer.writeInt16LE(Math.max(-32768, Math.min(32767, val)), i);
     }
     return buffer;
});

// 5. Click: Short tick
generateSoundFile('click.wav', () => {
    return generateTone(0.05, 'noise', 0, 0.3);
});

console.log('All sounds generated successfully.');
