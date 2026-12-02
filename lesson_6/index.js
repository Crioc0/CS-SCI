"use strict";
// class Benchmark {
//   // Замер суммарного времени выполнения operation 100_000 раз на одном массиве
//   static measureTotalTime(
//     createArray: () => number[],
//     operation: (arr: number[]) => void,
//     iterations: number = 100_000,
//   ): number {
//     // Прогрев JIT на отдельном массиве
//     const warmupArr = createArray();
//     for (let i = 0; i < 100; i++) {
//       operation(warmupArr);
//     }
//
//     // Основной замер
//     const arr = createArray();
//     const start = performance.now();
//     for (let i = 0; i < iterations; i++) {
//       operation(arr);
//     }
//     const end = performance.now();
//     return end - start;
//   }
//
//   static createArrayWithFill(length: number): number[] {
//     return new Array(length).fill(0);
//   }
//
//   static createArrayWithNewArray(length: number): number[] {
//     return new Array(length);
//   }
//
//   static createArrayWithHoles(length: number): number[] {
//     const result = [];
//     result[length - 1] = 0;
//     return result;
//   }
//
//   static createArrayWithRandomHoles(
//     length: number,
//     fillRatio: number = 0.5, // доля заполненных элементов (0..1)
//     useSeed: number | null = 42, // null = без фиксации seed, число = детерминированный random
//   ): number[] {
//     // Создаём массив с дырами (ни одного элемента не присвоено)
//     const array = new Array(length);
//
//     // Простая детерминированная "случайность" (если нужен повторяемый результат)
//     const random =
//       useSeed !== null
//         ? (() => {
//             let seed = useSeed;
//             return () => {
//               seed = (seed * 9301 + 49297) % 233280;
//               return seed / 233280;
//             };
//           })()
//         : () => Math.random();
//
//     for (let i = 0; i < length; i++) {
//       if (random() < fillRatio) {
//         array[i] = 0; // заполненная ячейка
//       }
//       // иначе — дыра (не присваиваем ничего)
//     }
//     return array;
//   }
//
//   private static runOperationBenchmark(
//     operationName: string,
//     operation: (arr: number[]) => void,
//     size: number,
//   ) {
//     console.log(`\n${"=".repeat(60)}`);
//     console.log(`📌 ${operationName}: начальный размер = ${size}`);
//     console.log("=".repeat(60));
//
//     const creators = [
//       { name: "▶ fill-массив", fn: () => Benchmark.createArrayWithFill(size) },
//       {
//         name: "▶ new Array(length)",
//         fn: () => Benchmark.createArrayWithNewArray(size),
//       },
//       {
//         name: "▶ массив с рандомными дырками",
//         fn: () => Benchmark.createArrayWithRandomHoles(size),
//       },
//       {
//         name: "▶ массив с элементом в конце",
//         fn: () => Benchmark.createArrayWithHoles(size),
//       },
//     ];
//
//     for (const { name, fn } of creators) {
//       console.log(name);
//       const time = Benchmark.measureTotalTime(fn, operation);
//       console.log(`   Время 100 000 ${operationName}: ${time.toFixed(2)} мс`);
//     }
//   }
//
//   // Запуск всех тестов для всех размеров и операций
//   static runAll(sizes: number[]) {
//     const operations = [
//       { name: "push", fn: (arr: number[]) => arr.push(1) },
//       { name: "pop", fn: (arr: number[]) => arr.pop() },
//       { name: "unshift", fn: (arr: number[]) => arr.unshift(1) },
//       { name: "shift", fn: (arr: number[]) => arr.shift() },
//     ];
//
//     for (const size of sizes) {
//       for (const { name, fn } of operations) {
//         Benchmark.runOperationBenchmark(name, fn, size);
//       }
//     }
//   }
// }
//
// // ------------------ Запуск ------------------
// const sizes = [100, 1000, 10000, 100_000];
// Benchmark.runAll(sizes);
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var _Deque_buffer, _Deque_length, _Deque_start, _Deque_end;
Object.defineProperty(exports, "__esModule", { value: true });
// Плотный массив (все ячейки заполнены) — работает быстро и предсказуемо.
// Массив с дырками (пустые места) — обычно тоже нормально, но может тормозить.
// Массив, у которого заполнена только последняя ячейка — это катастрофа для скорости, особенно если удалять или добавлять элементы в начало.
class Deque {
    get capacity() {
        return __classPrivateFieldGet(this, _Deque_buffer, "f").length;
    }
    get buffer() {
        return __classPrivateFieldGet(this, _Deque_buffer, "f");
    }
    get length() {
        return __classPrivateFieldGet(this, _Deque_length, "f");
    }
    isEmpty() {
        return __classPrivateFieldGet(this, _Deque_length, "f") === 0;
    }
    constructor(capacity) {
        _Deque_buffer.set(this, void 0);
        _Deque_length.set(this, 0);
        _Deque_start.set(this, void 0);
        _Deque_end.set(this, void 0);
        __classPrivateFieldSet(this, _Deque_buffer, new Array(capacity), "f");
        __classPrivateFieldSet(this, _Deque_start, Math.floor(capacity / 2), "f");
        __classPrivateFieldSet(this, _Deque_end, __classPrivateFieldGet(this, _Deque_start, "f"), "f");
    }
    clear() {
        __classPrivateFieldGet(this, _Deque_buffer, "f").fill(undefined);
        const mid = Math.floor(this.capacity / 2);
        __classPrivateFieldSet(this, _Deque_start, mid, "f");
        __classPrivateFieldSet(this, _Deque_end, mid, "f");
        __classPrivateFieldSet(this, _Deque_length, 0, "f");
    }
    push(value) {
        var _a, _b;
        if (__classPrivateFieldGet(this, _Deque_end, "f") >= this.capacity) {
            this.resize();
        }
        __classPrivateFieldSet(this, _Deque_length, (_a = __classPrivateFieldGet(this, _Deque_length, "f"), _a++, _a), "f");
        __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_end, "f")] = value;
        __classPrivateFieldSet(this, _Deque_end, (_b = __classPrivateFieldGet(this, _Deque_end, "f"), _b++, _b), "f");
        return value;
    }
    pop() {
        var _a;
        if (this.isEmpty()) {
            return undefined;
        }
        __classPrivateFieldSet(this, _Deque_end, (_a = __classPrivateFieldGet(this, _Deque_end, "f"), _a--, _a), "f");
        const value = __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_end, "f")];
        __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_end, "f")] = undefined;
        return value;
    }
    unshift(value) {
        var _a, _b;
        if (__classPrivateFieldGet(this, _Deque_start, "f") <= 0) {
            this.resize();
        }
        __classPrivateFieldSet(this, _Deque_start, (_a = __classPrivateFieldGet(this, _Deque_start, "f"), _a--, _a), "f");
        __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_start, "f")] = value;
        __classPrivateFieldSet(this, _Deque_length, (_b = __classPrivateFieldGet(this, _Deque_length, "f"), _b++, _b), "f");
        return value;
    }
    peekFront() {
        return this.isEmpty() ? undefined : __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_start, "f")];
    }
    // Просмотр последнего элемента
    peekBack() {
        return this.isEmpty() ? undefined : __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_end, "f") - 1];
    }
    shift() {
        var _a;
        if (this.isEmpty()) {
            return undefined;
        }
        const value = __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_start, "f")];
        __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_start, "f")] = undefined;
        __classPrivateFieldSet(this, _Deque_start, (_a = __classPrivateFieldGet(this, _Deque_start, "f"), _a++, _a), "f");
        return value;
    }
    resize() {
        const newCapacity = this.capacity * 2;
        const newBuffer = new Array(newCapacity);
        const offset = Math.floor((newCapacity - __classPrivateFieldGet(this, _Deque_length, "f")) / 2);
        for (let i = 0; i < __classPrivateFieldGet(this, _Deque_length, "f"); i++) {
            newBuffer[offset + i] = __classPrivateFieldGet(this, _Deque_buffer, "f")[__classPrivateFieldGet(this, _Deque_start, "f") + i];
        }
        __classPrivateFieldSet(this, _Deque_buffer, newBuffer, "f");
        __classPrivateFieldSet(this, _Deque_start, offset, "f");
        __classPrivateFieldSet(this, _Deque_end, offset + this.length, "f");
    }
}
_Deque_buffer = new WeakMap(), _Deque_length = new WeakMap(), _Deque_start = new WeakMap(), _Deque_end = new WeakMap();
function runBenchmark() {
    const SIZE = 300000;
    // ---- RingBuffer ----
    const rb = new Deque(SIZE);
    console.time("Буфер");
    for (let i = 0; i < SIZE; i++) {
        if (i % 2 === 0)
            rb.push(i);
        else
            rb.unshift(i);
        if (i % 10 === 0) {
            rb.pop();
            rb.shift();
        }
    }
    console.timeEnd("Буфер");
    // ---- Array ----
    const arr = [];
    console.time("Массив");
    for (let i = 0; i < SIZE; i++) {
        if (i % 2 === 0)
            arr.push(i);
        else
            arr.unshift(i);
        if (i % 10 === 0) {
            arr.pop();
            arr.shift();
        }
    }
    console.timeEnd("Массив");
}
runBenchmark();
