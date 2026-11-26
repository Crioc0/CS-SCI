abstract class BCDInterface {
    // Можно усложнить и сделать поддержку number | bigint
    constructor(num: number) { /* ... */ }

    abstract toBigint(): bigint;
    abstract toNumber(): number;
    abstract toString(): string;

    // Возвращает значение разряда BCD числа на указанной позиции.
    // Отрицательная позиция означает разряд "с конца".
    abstract at(index: number): number;
}

class BCD implements BCDInterface{
    readonly mask  = 0xF
    readonly length : number = 0;
    private readonly buffer: Uint8Array
    constructor(num: number) {
        if (!Number.isSafeInteger(num) || num < 0) {
            throw new RangeError(`BCD expects a non-negative safe integer, got ${num}`);
        }

        let len = 1;
        for (let n = num; n >= 10; n = Math.floor(n / 10)) len++;

        this.length = len;
        this.buffer = new Uint8Array(Math.ceil(len / 2));

        let div = 10 ** (len - 1);
        for (let i = 0; i < len; i++) {
            const digit = Math.floor(num / div) % 10;
            div = Math.floor(div / 10);
            this.buffer[i >> 1] |= (i & 1) === 0 ? digit << 4 : digit;
        }
    }

    toString(): string {
        const digits: string[] = [];
        for (let i = 0; i < this.length; i++) {
            digits.push(String(this.at(i)));
        }
        return digits.join("");
    }

    toBigint(): bigint {
        let num = 0n
        let pow = 1n
        for (let i = this.length - 1; i >= 0; i--) {
            num+= BigInt(this.at(i)) *pow;
            pow*=10n
        }
        return num
    }

    toNumber(): number {
        let num = 0;
        let pow = 1;
        for (let i = this.length - 1; i >= 0; i--) {
            num += this.at(i) * pow;
            pow *= 10;
        }
        return num;
    }

    at(i: number): number {
        if (i >= this.length) throw new Error('Ошибка');
        if (i< 0) {
            i+= this.length;
        }
        const byte = this.buffer[Math.floor(i/2)];
        return i%2 ===0 ? (byte >> 4) & this.mask : byte & this.mask;
    }
}

const bcd = new BCD(312714)
console.log(bcd.at(0))
console.log(bcd.at(1))
console.log(bcd.at(2))
console.log(bcd.at(3))
console.log(bcd.at(4))
console.log(bcd.at(5))

console.log(bcd.toString())
console.log(bcd.toNumber())
console.log(bcd.toBigint())

console.log("нечетное")
const odd = new BCD(12714)
console.log(odd.at(0))
console.log(odd.at(1))
console.log(odd.at(2))
console.log(odd.at(3))
console.log(odd.at(4))

