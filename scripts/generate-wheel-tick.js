const fs = require('fs');
const path = require('path');

const sampleRate = 22050;
const durationSeconds = 0.052;
const sampleCount = Math.round(sampleRate * durationSeconds);
const bytesPerSample = 2;
const dataSize = sampleCount * bytesPerSample;
const buffer = Buffer.alloc(44 + dataSize);

function writeAscii(offset, value) {
  buffer.write(value, offset, value.length, 'ascii');
}

function writeHeader() {
  writeAscii(0, 'RIFF');
  buffer.writeUInt32LE(36 + dataSize, 4);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * bytesPerSample, 28);
  buffer.writeUInt16LE(bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  writeAscii(36, 'data');
  buffer.writeUInt32LE(dataSize, 40);
}

function createSample(index) {
  const time = index / sampleRate;
  const attack = Math.min(1, time / 0.0012);
  const decay = Math.exp(-time * 125);
  const woodTone = Math.sin(2 * Math.PI * 860 * time) * 0.34;
  const bodyTone = Math.sin(2 * Math.PI * 1760 * time) * 0.2;
  const texturedClick = (Math.random() * 2 - 1) * Math.exp(-time * 260) * 0.28;
  const sample = (woodTone + bodyTone + texturedClick) * decay * attack;

  return Math.max(-1, Math.min(1, sample));
}

writeHeader();

for (let index = 0; index < sampleCount; index += 1) {
  buffer.writeInt16LE(Math.round(createSample(index) * 32767), 44 + index * bytesPerSample);
}

const outputPath = path.resolve(
  __dirname,
  '..',
  'miniprogram',
  'assets',
  'audio',
  'wheel-tick.wav'
);
fs.writeFileSync(outputPath, buffer);
console.log(`Generated ${outputPath} (${buffer.length} bytes)`);
