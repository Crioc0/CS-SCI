import {RGBA} from "./RGBA";
type RGBAInput = string | ArrayLike<number>;
export class Vector {
    #capacity: number;
    #length: number;
    #view: typeof RGBA

    #bytes: Uint8Array
    #bytesOffset = 0

    constructor(
        { capacity, length = 0 }: { capacity?: number; length?: number },
        view: typeof RGBA,
        data: ArrayBuffer | ArrayBufferView | null = null
    ) {
        capacity ??= length;
        if (capacity < length) {
            throw new RangeError("Capacity must be greater or equal to length");
        }

        this.#capacity = capacity;
        this.#length = length;
        this.#view = view;



        let buffer: ArrayBuffer;
        let byteOffset = 0;

        const byteLength = capacity * view.BYTES_PER_ELEMENT;

        if (data != null) {
            if (ArrayBuffer.isView(data)) {
                // ArrayBufferView (Uint8Array, DataView, ...)
                if (!(data.buffer instanceof ArrayBuffer)) {
                    throw new TypeError("SharedArrayBuffer is not supported");
                }
                buffer = data.buffer;
                byteOffset = data.byteOffset;
                if (data.byteLength < byteLength) {
                    throw new Error("Invalid bytes length");
                }
            } else if (data instanceof ArrayBuffer) {
                buffer = data;
                byteOffset = 0;
                if (data.byteLength < byteLength) {
                    throw new Error("Invalid bytes length");
                }
            } else {
                throw new TypeError("data must be ArrayBuffer or ArrayBufferView");
            }
        } else {
            const minByteLength = 1024;
            const maxByteLength = byteLength <= minByteLength
                ? minByteLength
                : byteLength * 2;
            buffer = new ArrayBuffer(byteLength, { maxByteLength });
        }

        this.#bytes = new Uint8Array(buffer, byteOffset, byteLength);
    }

    #getOffset(index: number) {
        if (index < 0 || index >= this.#capacity) {
            throw new RangeError(`Index out of bounds: ${index}`);
        }

        return index * this.#view.BYTES_PER_ELEMENT;
    }

    get(index:number) {
        return this.#view.get(this.#bytes, this.#getOffset(index));
    }

    unshift(...values: RGBAInput[]): number {
        if (values.length === 0) {
            return this.#length;
        }

        const newLength = this.#length + values.length;

        if (newLength >= this.#capacity) {
            this.#reserve(newLength);
        }

        // Сдвиг существующих элементов
        if (this.#length > 0) {
            const targetOffset = values.length * this.#view.BYTES_PER_ELEMENT;
            this.#bytes.copyWithin(targetOffset, 0, this.#length * this.#view.BYTES_PER_ELEMENT);
        }

        for (let i = 0; i < values.length; i++) {
            this.#view.set(this.#bytes, i * this.#view.BYTES_PER_ELEMENT, values[i]);
        }

        this.#length += values.length;
        return this.#length;
    }

    shift() {
        if (this.#length === 0) {
            return undefined;
        }

        const first = this.#view.get(this.#bytes, 0);

        if (this.#length > 1) {
            this.#bytes.copyWithin(0, this.#view.BYTES_PER_ELEMENT, this.#length * this.#view.BYTES_PER_ELEMENT);
        }

        this.#length--;
        return first;
    }

    push(...values: RGBAInput[]): number {
        if (values.length === 0) return this.#length;

        const newLength = this.#length + values.length;
        if (newLength > this.#capacity) {   // > а не >=, т.к. capacity — максимум
            this.#reserve(newLength);
        }

        for (const value of values) {
            this.#view.set(this.#bytes, this.#getOffset(this.#length), value);
            this.#length++;
        }
        return this.#length;
    }

    pop(): number[] | undefined {
        if (this.#length === 0) return undefined;

        this.#length--
        return this.#view.get(this.#bytes, this.#getOffset(this.#length));

    }

    #reserve(minCapacity: number) {
        let newCapacity = this.#capacity;

        while (newCapacity < minCapacity) {
            newCapacity = Math.ceil(newCapacity * 1.5)
        }

        const newByteLength = newCapacity * this.#view.BYTES_PER_ELEMENT;
        const buffer = this.#bytes.buffer
        if (!(buffer instanceof ArrayBuffer)) {
            throw new TypeError("SharedArrayBuffer is not supported");
        }
        if (buffer.resizable && buffer.maxByteLength >= newByteLength) {
            buffer.resize(newByteLength);
            this.#bytes = new Uint8Array(buffer, this.#bytesOffset, newByteLength);
        } else {

            const maxByteLength = Math.max(newByteLength, buffer.maxByteLength || newByteLength)

            const newBuffer = new ArrayBuffer(newByteLength, {maxByteLength});
            const newBites = new Uint8Array(newBuffer)
            newBites.set(this.#bytes)
            this.#bytes = newBites
            this.#bytesOffset = 0

        }
        this.#capacity = newCapacity
    }


    get bytes(){
        return this.#bytes;
    }
}

const vector = new Vector({capacity:20},RGBA);
vector.shift([5,1,2,3])

vector.push([1,2,3,4], [5,1,2,5]);
vector.unshift([5,1,2,341])

console.log(vector.get(0));
console.log(vector.pop())