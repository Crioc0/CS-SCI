"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cyclicLeftShift = cyclicLeftShift;
exports.cyclicRightShift = cyclicRightShift;
function cyclicLeftShift(num, k) {
    k = ((k % 32) + 32) % 32;
    if (k === 0)
        return num >>> 0;
    return ((num << k) | (num >>> (32 - k))) >>> 0;
}
function cyclicRightShift(num, k) {
    k = ((k % 32) + 32) % 32;
    if (k === 0)
        return num >>> 0;
    return ((num << (32 - k)) | (num >>> k)) >>> 0;
}
console.log(cyclicLeftShift(0b111111010_00000000_00000000_00000001, 0).toString(2).padStart(32, "0"));
console.log(cyclicRightShift(0b111111111_00000000_00000000_00000001, 8).toString(2).padStart(32, "0"));
