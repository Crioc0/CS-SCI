type RGBAInput = string | ArrayLike<number>;
export class RGBA {

    static BYTES_PER_ELEMENT = 4

    get [Symbol.toStringTag]() {
        return `${this.constructor.name}`;
    }

    static get(bytes: Uint8Array, bytesOffset: number): number[] {
        if (bytesOffset < 0 || bytesOffset + 4 > bytes.byteLength) {
            throw new RangeError("bytesOffset out of bounds");
        }
        return [
            bytes[bytesOffset],
            bytes[bytesOffset + 1],
            bytes[bytesOffset + 2],
            bytes[bytesOffset + 3],
        ];
    }

    get red()   { return this.#bytes[0] }
    set red(v)  { this.#bytes[0] = v }
    get green() { return this.#bytes[1] }
    set green(v){ this.#bytes[1] = v }
    get blue()  { return this.#bytes[2] }
    set blue(v) { this.#bytes[2] = v }
    get alpha() { return this.#bytes[3] }
    set alpha(v){ this.#bytes[3] = v }

    static set(bytes: Uint8Array, bytesOffset: number, color: RGBAInput) {
        if (bytesOffset < 0 || bytesOffset + 4 > bytes.byteLength) {
            throw new RangeError("bytesOffset out of bounds");
        }
        if (typeof color === 'string') {
            if (color.startsWith('#')) color = color.slice(1);

            const hexRe = /([0-9a-f])/ig;
            if (!/^[0-9a-f]+$/i.test(color)) {
                throw new TypeError("Invalid hex color");
            }

            if (![3, 4, 6, 8].includes(color.length)) {
                throw new TypeError("Invalid hex color length");
            }

            if (color.length === 3 || color.length === 4) {
                color = color.replace(hexRe, "$1$1");
            } else {
                color = color.padEnd(8, "F");
            }

            const arr = this.hexToUint8Array(color);
            bytes[bytesOffset]     = arr[0];
            bytes[bytesOffset + 1] = arr[1];
            bytes[bytesOffset + 2] = arr[2];
            bytes[bytesOffset + 3] = arr[3];
            return;
        }

        if (Array.isArray(color)) {
            if (color.length < 3) throw new TypeError("Invalid argument");
        } else if (color instanceof Uint8Array) {
            if (color.byteLength < 3) throw new TypeError("Invalid argument");
        } else {
            throw new TypeError("Invalid argument");
        }

        for (let i = 0; i < 3; i++) {
            const v = color[i];
            if (!Number.isInteger(v) || v < 0 || v > 255) {
                throw new RangeError("Color channel must be an integer 0..255");
            }
        }
        bytes[bytesOffset]     = color[0];
        bytes[bytesOffset + 1] = color[1];
        bytes[bytesOffset + 2] = color[2];
        bytes[bytesOffset + 3] = color[3] ?? 255;
    }

    static hexToUint8Array(hex: string): Uint8Array {
        if (hex.length % 2 !== 0) throw new Error('Invalid hex string');
        const bytes = new Uint8Array(hex.length / 2);
        for (let i = 0; i < bytes.length; i++) {
            const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
            if (Number.isNaN(byte)) throw new Error('Invalid hex string');
            bytes[i] = byte;
        }
        return bytes;
    }

    #bytes: Uint8Array

    constructor(data: Uint8Array | ArrayBuffer | DataView, bytesOffset: number = 0) {
        if (bytesOffset < 0 || bytesOffset + 4 > data.byteLength) {
            throw new Error("bytesOffset must leave at least 4 bytes in data");
        }



        if (data instanceof Uint8Array) {
            // view на 4 байта, без копирования
            this.#bytes = data.subarray(bytesOffset, bytesOffset + 4);
        } else if (data instanceof DataView) {
            // view на 4 байта внутри buffer, с учётом byteOffset самого DataView
            this.#bytes = new Uint8Array(
                data.buffer,
                data.byteOffset + bytesOffset,
                4
            );
        } else {
            // ArrayBuffer
            this.#bytes = new Uint8Array(data, bytesOffset, 4);
        }
    }
}

