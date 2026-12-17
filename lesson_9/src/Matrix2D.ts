import { RGBA } from "./RGBA";

type RGBAConstructor = typeof RGBA;

export class Matrix2D {
    #rows: number;
    #cols: number;
    #view: RGBAConstructor;
    #bytes: Uint8Array;

    constructor(
        rows: number,
        cols: number,
        view: RGBAConstructor,
        data: ArrayBuffer | ArrayBufferView | null = null
    ) {
        if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows <= 0 || cols <= 0) {
            throw new RangeError("rows and cols must be positive integers");
        }

        this.#rows = rows;
        this.#cols = cols;
        this.#view = view;

        const bytesLength = rows * cols * view.BYTES_PER_ELEMENT;

        let buffer: ArrayBuffer;
        let byteOffset = 0;

        if (data != null) {
            if (ArrayBuffer.isView(data)) {
                if (!(data.buffer instanceof ArrayBuffer)) {
                    throw new TypeError("SharedArrayBuffer is not supported");
                }
                buffer = data.buffer;
                byteOffset = data.byteOffset;
                if (data.byteLength < bytesLength) {
                    throw new Error("Invalid bytes length");
                }
            } else {
                buffer = data;
                if (buffer.byteLength < bytesLength) {
                    throw new Error("Invalid bytes length");
                }
            }
        } else {
            buffer = new ArrayBuffer(bytesLength);
        }

        this.#bytes = new Uint8Array(buffer, byteOffset, bytesLength);
    }

    fill(value: string | number[] | Uint8Array): void {
        for (let offset = 0; offset < this.#bytes.length; offset += this.#view.BYTES_PER_ELEMENT) {
            this.#view.set(this.#bytes, offset, value);
        }
    }

    set(row: number, col: number, value: string | number[] | Uint8Array): void {
        this.#view.set(this.#bytes, this.#getOffset(row, col), value);
    }

    get(row: number, col: number): number[] {
        return this.#view.get(this.#bytes, this.#getOffset(row, col));
    }

    #getOffset(row: number, col: number): number {
        if (row < 0 || row >= this.#rows || col < 0 || col >= this.#cols) {
            throw new RangeError(`Index out of bounds: [${row}, ${col}]`);
        }
        return (row * this.#cols + col) * this.#view.BYTES_PER_ELEMENT;
    }

    get bytes(): Uint8Array {
        return this.#bytes;
    }

    view(row: number, col: number) {
        return new this.#view(this.#bytes, this.#getOffset(row, col));
    }
}

const image = new Matrix2D(11, 11, RGBA);

image.fill("#FFF");


// Чтение 10-го пиксела в 1 строке: сколько байт прочитать и как вернуть результат определяет view
console.log(image.get(1, 10)); // [255, 255, 255, 255]

// Запись 10-го пиксела в 1 строке
image.set(1, 10, [255, 0, 0, 255]); // Явное задание цвета
image.set(1, 10, "#EFEFEF");        // Задание через HEX

// Метод view позволяет перейти к покомпонентному доступу к структуре или кортежу с возможностью редактирования
console.log(image.view(1, 10).red) // 239
image.view(1, 10).red = 255;
