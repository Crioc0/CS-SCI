type QueueTypes =
    Array<any> |
    Uint8Array |
    Uint8ClampedArray |
    Int8Array |
    Uint16Array |
    Int16Array |
    Uint32Array |
    Int32Array |
    Float32Array |
    Float64Array |
    BigUint64Array |
    BigInt64Array;

type ArrayConstructor<T> = new (capacity: number) => T;

type ArrayValue<T> = T extends Array<infer E> ? E : T extends BigUint64Array | BigInt64Array ? bigint : number;

class ListNode<T> {
    value: T;
    prev: ListNode<T> | null = null;
    next: ListNode<T> | null = null;

    constructor(value: T, {prev, next}: {prev?: ListNode<T> | null, next?: ListNode<T> | null}) {
        this.value = value;

        if (prev != null) {
            this.prev = prev;
            prev.next = this
        }

        if (next != null) {
            this.next = next;
            next.prev = this
        }
    }
}

class LinkedList<T> {
    first: ListNode<T> | null = null;
    last: ListNode<T> | null = null;

    pushFront(value: T) {
        const {first} = this

        this.first = new ListNode<T>(value,{next:first})
        if (this.last == null) {
            this.last = this.first
        }
    }

    popFront() {
        const {first} = this
        if (!first) {
            return undefined
        }
        const newFirst = first.next
        if (newFirst) {
            newFirst.prev = null
            this.first = newFirst
        } else {
            this.first = null
            this.last = null
        }
        first.next = null
        return first.value
    }

    pushBack(value: T) {
        const {last} = this
        this.last = new ListNode<T>(value,{prev:last})
        if (this.first == null) {
            this.first = this.last
        }
    }

    popBack() {
        const {last } =this
        if (!last) {
            return undefined
        }
        const newLast = last.prev
        if (newLast) {
            newLast.next = null
            this.last = newLast
        } else {
            this.first = null
            this.last = null
        }
        last.prev = null
        return last.value
    }

    peekFront(): T | undefined { return this.first?.value }
    peekBack(): T | undefined { return this.last?.value }
}

class Deque<T extends  QueueTypes> {
    length: number = 0;

    readonly capacity: number;
    readonly ArrayConstructor: ArrayConstructor<T>

    list: LinkedList<T>
    firstIndex: number| null = null
    lastIndex: number | null = null

    constructor(ArrayConstructor: ArrayConstructor<T>,capacity: number) {
        if (!Number.isSafeInteger(capacity) || capacity <= 0) {
            throw new TypeError(`Capacity must be a positive safe integer, got ${capacity}`);
        }

        this.capacity = capacity;
        this.ArrayConstructor = ArrayConstructor;

        this.list = new LinkedList();
        this.list.pushFront(new ArrayConstructor(capacity))
    }

    push(value: ArrayValue<T>) : number {
        return this.pushBack(value)
    }

    pop(): ArrayValue<T> | undefined {
        return this.popBack();
    }

    unshift(value: ArrayValue<T>): number {
        return this.pushFront(value);
    }

    shift(): number {
        return this.popFront();
    }

    pushFront(value: ArrayValue<T>): number {
        this.length++

        let {firstIndex} = this

        if (firstIndex == null) {
            firstIndex = Math.floor(this.capacity / 2)
        } else {
            firstIndex--

            if(firstIndex < 0) {
                firstIndex = this.capacity - 1
                this.list.pushFront(new this.ArrayConstructor(this.capacity))
            }
        }
        this.firstIndex = firstIndex
        this.list.first!.value[firstIndex] = value

        if (this.lastIndex == null) {
            this.lastIndex = this.firstIndex
        }

        return this.length
    }

    popFront() {
        let {firstIndex} = this

        if (firstIndex == null) {
            return undefined
        }

        this.length--
        const value = this.list.first!.value[firstIndex]

        if (firstIndex === this.lastIndex && this.list.first === this.list.last) {
            this.firstIndex = null
            this.lastIndex = null
        } else {
            firstIndex++
            if (firstIndex >= this.capacity) {
                firstIndex = 0
                this.list.popFront()
            }
        }
        this.firstIndex = firstIndex
        return value
    }

    pushBack(value: ArrayValue<T>): number {
        this.length++
        let {lastIndex} = this

        if (lastIndex == null) {
            lastIndex = Math.floor(this.capacity / 2)
        } else {
            lastIndex++

            if (lastIndex >= this.capacity) {
                lastIndex = 0
                this.list.pushBack(new this.ArrayConstructor(this.capacity))
            }
        }
        this.lastIndex = lastIndex
        this.list.last!.value[lastIndex] = value

        if (this.firstIndex == null) {
            this.firstIndex = this.lastIndex
        }
        return this.length
    }

    popBack(): ArrayValue<T> |undefined {
        let {lastIndex} = this

        if (lastIndex == null) {
            return undefined
        }

        this.length--
        const value = this.list.last!.value[lastIndex]

        if(lastIndex === this.firstIndex && this.list.first === this.list.last) {
            this.firstIndex = null
            this.lastIndex = null
        } else {
            lastIndex--
            if (lastIndex >= this.capacity) {
                lastIndex = this.capacity - 1
                this.list.popBack()
            }
            this.lastIndex = lastIndex
        }
        return value
    }

}


const list = new LinkedList();
list.pushFront(1)
list.pushFront(2)
list.pushBack(5)
console.log(list)
console.log(list.popBack())
console.log(list)
// console.log(list.popFront())
// console.log(list.popFront())
// list.pushFront(2)
// list.pushFront(2)
// console.log(list.popFront())
// console.log(list.last)
// console.log(list)

const dequeue = new Deque(Uint8Array, 64);
console.log(dequeue.unshift(1) === 1);
console.log(dequeue.unshift(2) === 2);
console.log(dequeue.unshift(3) === 3);

console.log(dequeue.length === 3);
console.log(dequeue.shift() === 3); // Удаляет с начала, возвращает удаленный элемент - 3

console.log(dequeue.push(4) === 3);
console.log(dequeue.push(5) === 4);
console.log(dequeue.push(6) === 5);

console.log(dequeue.pop() === 6);