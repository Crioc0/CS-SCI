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

// Плотный массив (все ячейки заполнены) — работает быстро и предсказуемо.
// Массив с дырками (пустые места) — обычно тоже нормально, но может тормозить.
// Массив, у которого заполнена только последняя ячейка — это катастрофа для скорости, особенно если удалять или добавлять элементы в начало.

class Deque {
  #buffer
  #length = 0
  #start
  #end

  get capacity () {
    return this.#buffer.length
  }

  get buffer() {
    return this.#buffer
  }

  get length() {
    return this.#length
  }

  isEmpty () {
    return this.#length === 0
  }

  constructor(capacity:number) {
    this.#buffer = new Array(capacity)
    this.#start = Math.floor(capacity / 2)
    this.#end = this.#start
  }

  clear() {
    this.#buffer.fill(undefined)
    const mid = Math.floor(this.capacity / 2)
    this.#start = mid
    this.#end = mid
    this.#length = 0;
  }


  push(value:number) {
    if (this.#end >=this.capacity) {
      this.resize()
    }
    this.#length++
    this.#buffer[this.#end] = value
    this.#end++
    return value
  }

  pop() {
    if(this.isEmpty()) {
      return undefined
    }
    this.#end--
    const value = this.#buffer[this.#end]
    this.#buffer[this.#end] = undefined
    return value
  }

  unshift(value:number) {
    if(this.#start <=0) {
      this.resize()
    }
    this.#start--
    this.#buffer[this.#start] = value
    this.#length++
    return value
  }

  peekFront() {
    return this.isEmpty() ? undefined : this.#buffer[this.#start];
  }

  // Просмотр последнего элемента
  peekBack() {
    return this.isEmpty() ? undefined : this.#buffer[this.#end - 1];
  }

  shift() {
    if (this.isEmpty()) {
      return undefined
    }

    const value = this.#buffer[this.#start]

    this.#buffer[this.#start] = undefined
    this.#start++
    return value
  }

  resize() {
    const newCapacity = this.capacity * 2
    const newBuffer = new Array(newCapacity)
    const offset = Math.floor((newCapacity- this.#length) / 2)
    for (let i = 0; i < this.#length; i++) {
      newBuffer[offset + i] = this.#buffer[this.#start + i]
    }
    this.#buffer = newBuffer
    this.#start = offset
    this.#end = offset + this.length
  }
}

function runBenchmark() {
  const SIZE = 300_000;

  // ---- RingBuffer ----
  const rb = new Deque(SIZE);
  console.time("Буфер");
  for (let i = 0; i < SIZE; i++) {
    if (i % 2 === 0) rb.push(i);
    else rb.unshift(i);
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
    if (i % 2 === 0) arr.push(i);
    else arr.unshift(i);
    if (i % 10 === 0) {
      arr.pop();
      arr.shift();
    }
  }
  console.timeEnd("Массив");
}
runBenchmark();
