"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const instructions = {
    'SET A': 0,
    'PRINT A': 1,
    'IFN A': 2,
    'RET': 3,
    'DEC A': 4,
    'JMP': 5,
    'SET B': 6, // новый: положить число в B
    'IF5 B': 7, // новый: если B != 5 — пропустить следующую
    'PRINT B': 8 // новый: напечатать B
};
const program = [
    // 0: SET A = 0
    instructions['SET A'],
    0,
    // 2: SET B = 5
    instructions['SET B'],
    5,
    // 4: IFN A — внешнее условие: если A != 0 → пропустить IF5 B
    instructions['IFN A'],
    // 5: IF5 B — внутреннее: если B != 5 → пропустить RET
    instructions['IF5 B'],
    // 6: RET 0 — выполнится, только если A == 0 И B == 5
    instructions['RET'],
    0,
    // 8: PRINT A — сюда попадём, если условие не выполнено
    instructions['PRINT A'],
    // 9: PRINT B
    instructions['PRINT B'],
    // 10: RET 1 — вернуть 1 (признак «условие не выполнено»)
    instructions['RET'],
    1
];
function execute(program) {
    let acc = 0;
    let b = 0;
    let cursor = 0;
    let currInstruction = program[cursor];
    let skipNextInstruction = false;
    function canExecute() {
        const result = !skipNextInstruction;
        skipNextInstruction = false;
        return result;
    }
    while (currInstruction != null) {
        switch (currInstruction) {
            case instructions['SET A']:
                cursor++;
                if (canExecute())
                    acc = program[cursor];
                break;
            case instructions['SET B']:
                cursor++;
                if (canExecute())
                    b = program[cursor];
                break;
            case instructions['PRINT A']:
                if (canExecute())
                    console.log('A =', acc);
                break;
            case instructions['PRINT B']:
                if (canExecute())
                    console.log('B =', b);
                break;
            case instructions['IFN A']:
                if (canExecute()) {
                    if (acc !== 0)
                        skipNextInstruction = true;
                }
                else {
                    skipNextInstruction = true; // продление пропуска
                }
                break;
            case instructions['IF5 B']:
                if (canExecute()) {
                    if (b !== 4)
                        skipNextInstruction = true;
                }
                else {
                    skipNextInstruction = true; // продление пропуска
                }
                break;
            case instructions['RET']:
                cursor++;
                if (canExecute())
                    return program[cursor];
                break;
            case instructions['DEC A']:
                if (canExecute())
                    acc--;
                break;
            case instructions['JMP']:
                cursor++;
                if (canExecute())
                    cursor = program[cursor] - 1;
                break;
        }
        currInstruction = program[++cursor];
    }
}
console.log('result =', execute(program));
// Выведет в консоль:
// 10
// 9
// 8
// 7
// 6
// 5
// И вернёт 0
