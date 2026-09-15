/**
 * Interactive Quiz System - W3Schools Style
 * College of Computer Studies Learning Platform
 */

// Quiz Questions Database
const quizData = {
    basics: [
        {
            question: "Which of the following is the correct way to declare a variable in Java?",
            options: ["variable x = 5;", "int x = 5;", "x = 5 int;", "declare x = 5;"],
            correct: 1,
            difficulty: "easy",
            explanation: "In Java, you must specify the data type before the variable name. 'int x = 5;' declares an integer variable named x with value 5."
        },
        {
            question: "What is the output of: System.out.println(10 + 20 + \"Hello\");",
            options: ["1020Hello", "30Hello", "10 + 20 + Hello", "Error"],
            correct: 1,
            difficulty: "medium",
            explanation: "Java evaluates left to right. First 10 + 20 = 30, then 30 is concatenated with \"Hello\" resulting in \"30Hello\"."
        },
        {
            question: "Which data type is used to store a single character?",
            options: ["String", "char", "Character", "letter"],
            correct: 1,
            difficulty: "easy",
            explanation: "The 'char' data type is used to store a single character in Java, enclosed in single quotes like 'A'."
        },
        {
            question: "What is the default value of an int instance field in Java?",
            options: ["null", "0", "undefined", "-1"],
            correct: 1,
            difficulty: "easy",
            explanation: "An int instance field defaults to 0. Local variables must be initialized before use."
        },
        {
            question: "Which operator is used to compare two values for equality?",
            options: ["=", "==", "===", "equals"],
            correct: 1,
            difficulty: "easy",
            explanation: "The == operator compares two primitive values for equality. For objects, use .equals() method."
        },
        {
            question: "What is the result of 17 % 5?",
            options: ["3", "2", "3.4", "17"],
            correct: 1,
            difficulty: "medium",
            explanation: "The modulo operator (%) returns the remainder. 17 ÷ 5 = 3 remainder 2, so 17 % 5 = 2."
        },
        {
            question: "Which of the following is NOT a primitive data type in Java?",
            options: ["int", "boolean", "String", "double"],
            correct: 2,
            difficulty: "medium",
            explanation: "String is a class (reference type), not a primitive. The 8 primitives are: byte, short, int, long, float, double, boolean, char."
        },
        {
            question: "What does the ++ operator do?",
            options: ["Adds 2 to a variable", "Increments by 1", "Doubles the value", "Nothing"],
            correct: 1,
            difficulty: "easy",
            explanation: "The ++ operator increments a variable by 1. For example, x++ is equivalent to x = x + 1."
        },
        {
            question: "What is the output of: System.out.println(\"Hello\" + \"World\");",
            options: ["Hello World", "HelloWorld", "Hello + World", "Error"],
            correct: 1,
            difficulty: "easy",
            explanation: "The + operator concatenates strings without adding spaces. \"Hello\" + \"World\" = \"HelloWorld\"."
        },
        {
            question: "Which keyword is used to define a constant in Java?",
            options: ["const", "final", "constant", "static"],
            correct: 1,
            difficulty: "medium",
            explanation: "The 'final' keyword makes a variable constant - its value cannot be changed after initialization."
        },
        // True/False questions for Basics
        {
            type: "truefalse",
            question: "In Java, variable names can start with a number.",
            correct: false,
            difficulty: "easy",
            explanation: "Variable names in Java cannot start with a number. They must start with a letter, underscore (_), or dollar sign ($)."
        },
        {
            type: "truefalse",
            question: "The 'double' data type can store decimal numbers.",
            correct: true,
            difficulty: "easy",
            explanation: "The 'double' data type is used to store floating-point numbers (decimals) with double precision."
        },
        {
            type: "truefalse",
            question: "Java is case-sensitive, so 'myVar' and 'myvar' are the same variable.",
            correct: false,
            difficulty: "easy",
            explanation: "Java is case-sensitive. 'myVar' and 'myvar' are treated as two different variables."
        },
        // Fill in the Blanks for Basics
        {
            type: "fillblank",
            question: "Complete the code to print 'Hello World':",
            code: "System.out._____(\"Hello World\");",
            correct: ["println", "print"],
            difficulty: "easy",
            explanation: "Use System.out.println() or System.out.print() to output text in Java."
        },
        {
            type: "fillblank",
            question: "Complete the code to declare an integer variable:",
            code: "_____ age = 25;",
            correct: ["int"],
            difficulty: "easy",
            explanation: "Use 'int' to declare an integer variable in Java."
        },
        {
            type: "fillblank",
            question: "Complete the code to make a variable constant:",
            code: "_____ int MAX = 100;",
            correct: ["final"],
            difficulty: "medium",
            explanation: "Use 'final' keyword to declare a constant that cannot be changed."
        },
        // Output questions for Basics
        {
            type: "output",
            question: "What is the output of this code?",
            code: "int x = 5;\nint y = 3;\nSystem.out.println(x + y);",
            correct: ["8"],
            difficulty: "easy",
            explanation: "5 + 3 = 8. The println outputs the sum of x and y."
        },
        {
            type: "output",
            question: "What is the output of this code?",
            code: "System.out.println(\"Java\" + 2 + 3);",
            correct: ["Java23"],
            difficulty: "medium",
            explanation: "Left to right: 'Java' + 2 = 'Java2', then 'Java2' + 3 = 'Java23'. String concatenation."
        },
        {
            type: "output",
            question: "What is the output of this code?",
            code: "System.out.println(2 + 3 + \"Java\");",
            correct: ["5Java"],
            difficulty: "medium",
            explanation: "Left to right: 2 + 3 = 5, then 5 + 'Java' = '5Java'."
        }
    ],
    selection: [
        {
            question: "What is the correct syntax for an if statement in Java?",
            options: ["if x > 5 then {}", "if (x > 5) {}", "if x > 5 {}", "if [x > 5] {}"],
            correct: 1,
            difficulty: "easy",
            explanation: "In Java, the condition must be enclosed in parentheses: if (condition) { code }"
        },
        {
            question: "What will be printed?",
            code: "int x = 10;\nif (x > 5) {\n    System.out.println(\"A\");\n} else {\n    System.out.println(\"B\");\n}",
            options: ["A", "B", "AB", "Nothing"],
            correct: 0,
            difficulty: "easy",
            explanation: "Since x (10) is greater than 5, the condition is true and \"A\" is printed."
        },
        {
            question: "Which operator means 'AND' in Java?",
            options: ["&", "&&", "AND", "||"],
            correct: 1,
            difficulty: "easy",
            explanation: "&& is the logical AND operator. Both conditions must be true for the result to be true."
        },
        {
            question: "What is the output?",
            code: "int score = 75;\nif (score >= 90) {\n    System.out.println(\"A\");\n} else if (score >= 80) {\n    System.out.println(\"B\");\n} else if (score >= 70) {\n    System.out.println(\"C\");\n} else {\n    System.out.println(\"F\");\n}",
            options: ["A", "B", "C", "F"],
            correct: 2,
            difficulty: "medium",
            explanation: "75 is not >= 90, not >= 80, but is >= 70, so \"C\" is printed."
        },
        {
            question: "What keyword ends a case in a switch statement?",
            options: ["end", "stop", "break", "exit"],
            correct: 2,
            difficulty: "easy",
            explanation: "The 'break' keyword exits the switch block. Without it, execution \"falls through\" to the next case."
        },
        {
            question: "What is the output?",
            code: "int day = 3;\nswitch (day) {\n    case 1: System.out.println(\"Mon\"); break;\n    case 2: System.out.println(\"Tue\"); break;\n    case 3: System.out.println(\"Wed\"); break;\n    default: System.out.println(\"Other\");\n}",
            options: ["Mon", "Tue", "Wed", "Other"],
            correct: 2,
            difficulty: "easy",
            explanation: "day is 3, which matches case 3, so \"Wed\" is printed."
        },
        {
            question: "Which expression checks if x is between 1 and 10 (inclusive)?",
            options: ["1 < x < 10", "x >= 1 && x <= 10", "x > 1 AND x < 10", "x between 1 and 10"],
            correct: 1,
            difficulty: "medium",
            explanation: "Use && to combine conditions. x >= 1 && x <= 10 checks if x is at least 1 AND at most 10."
        },
        {
            question: "What is the ternary operator in Java?",
            options: ["if-else", "? :", "switch", "&&"],
            correct: 1,
            difficulty: "medium",
            explanation: "The ternary operator ? : is a shorthand for if-else: condition ? valueIfTrue : valueIfFalse"
        },
        {
            question: "What is the output?",
            code: "boolean a = true;\nboolean b = false;\nSystem.out.println(a || b);",
            options: ["true", "false", "1", "Error"],
            correct: 0,
            difficulty: "easy",
            explanation: "|| is OR operator. true OR false = true. At least one condition is true."
        },
        {
            question: "What happens if no case matches and there's no default?",
            options: ["Error occurs", "First case runs", "Nothing happens", "Last case runs"],
            correct: 2,
            difficulty: "medium",
            explanation: "If no case matches and there's no default block, the switch statement does nothing and execution continues."
        },
        // True/False questions for Selection
        {
            type: "truefalse",
            question: "The '==' operator can be used to compare String contents in Java.",
            correct: false,
            difficulty: "medium",
            explanation: "The '==' operator compares object references, not contents. Use .equals() method to compare String contents."
        },
        {
            type: "truefalse",
            question: "You can have multiple 'else if' statements after an 'if' statement.",
            correct: true,
            difficulty: "easy",
            explanation: "You can chain multiple 'else if' statements to check different conditions sequentially."
        },
        // Fill in the Blanks for Selection
        {
            type: "fillblank",
            question: "Complete the if statement:",
            code: "_____ (score >= 60) { System.out.println(\"Pass\"); }",
            correct: ["if"],
            difficulty: "easy",
            explanation: "Use 'if' keyword to start a conditional statement."
        },
        {
            type: "fillblank",
            question: "Complete the switch statement default case:",
            code: "_____: System.out.println(\"Invalid\");",
            correct: ["default"],
            difficulty: "easy",
            explanation: "Use 'default' for the fallback case in a switch statement."
        },
        // Output questions for Selection
        {
            type: "output",
            question: "What is the output of this code?",
            code: "int x = 10;\nif (x > 5) {\n    System.out.println(\"A\");\n} else {\n    System.out.println(\"B\");\n}",
            correct: ["A"],
            difficulty: "easy",
            explanation: "10 > 5 is true, so 'A' is printed."
        },
        {
            type: "output",
            question: "What is the output of this code?",
            code: "boolean a = true;\nboolean b = false;\nSystem.out.println(a && b);",
            correct: ["false"],
            difficulty: "easy",
            explanation: "true AND false = false. Both must be true for && to return true."
        }
    ],
    loops: [
        {
            question: "How many times will this loop execute?",
            code: "for (int i = 0; i < 5; i++) {\n    System.out.println(i);\n}",
            options: ["4 times", "5 times", "6 times", "Infinite"],
            correct: 1,
            difficulty: "easy",
            explanation: "i starts at 0 and runs while i < 5. Values: 0,1,2,3,4 = 5 iterations."
        },
        {
            question: "What is the output?",
            code: "int i = 0;\nwhile (i < 3) {\n    System.out.print(i + \" \");\n    i++;\n}",
            options: ["0 1 2", "1 2 3", "0 1 2 3", "1 2"],
            correct: 0,
            difficulty: "easy",
            explanation: "Prints i then increments. Output: 0 1 2 (stops when i becomes 3)."
        },
        {
            question: "What is the difference between while and do-while?",
            options: ["No difference", "do-while always runs at least once", "while is faster", "do-while can't use break"],
            correct: 1,
            difficulty: "medium",
            explanation: "do-while checks the condition AFTER executing, so it always runs at least once."
        },
        {
            question: "What does the 'break' statement do in a loop?",
            options: ["Skips current iteration", "Exits the loop", "Restarts the loop", "Pauses the loop"],
            correct: 1,
            difficulty: "easy",
            explanation: "break immediately exits the loop, continuing with code after the loop."
        },
        {
            question: "What does the 'continue' statement do?",
            options: ["Exits the loop", "Skips to next iteration", "Repeats current iteration", "Ends the program"],
            correct: 1,
            difficulty: "easy",
            explanation: "continue skips the rest of the current iteration and starts the next one."
        },
        {
            question: "What is the output?",
            code: "for (int i = 1; i <= 3; i++) {\n    for (int j = 1; j <= 2; j++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}",
            options: ["3 rows of 2 stars", "2 rows of 3 stars", "6 stars in one line", "Error"],
            correct: 0,
            difficulty: "medium",
            explanation: "Outer loop runs 3 times (rows), inner loop prints 2 stars per row."
        },
        {
            question: "How do you create an infinite loop?",
            options: ["for (;;)", "while (true)", "Both A and B", "Not possible"],
            correct: 2,
            difficulty: "medium",
            explanation: "Both for(;;) and while(true) create infinite loops that run until break or return."
        },
        {
            question: "What is the output?",
            code: "int sum = 0;\nfor (int i = 1; i <= 5; i++) {\n    sum += i;\n}\nSystem.out.println(sum);",
            options: ["5", "10", "15", "20"],
            correct: 2,
            difficulty: "medium",
            explanation: "sum = 1+2+3+4+5 = 15"
        },
        {
            question: "What is wrong with this loop?",
            code: "for (int i = 0; i < 10; i--) {\n    System.out.println(i);\n}",
            options: ["Syntax error", "Infinite loop", "Runs 10 times", "Nothing wrong"],
            correct: 1,
            difficulty: "hard",
            explanation: "i starts at 0 and decreases (i--), so i < 10 is always true. This is an infinite loop."
        },
        {
            question: "What is the output?",
            code: "for (int i = 0; i < 5; i++) {\n    if (i == 3) break;\n    System.out.print(i + \" \");\n}",
            options: ["0 1 2", "0 1 2 3", "0 1 2 3 4", "3"],
            correct: 0,
            difficulty: "medium",
            explanation: "Prints 0, 1, 2. When i=3, break exits the loop before printing."
        },
        // True/False questions for Loops
        {
            type: "truefalse",
            question: "A 'while' loop always executes at least once.",
            correct: false,
            difficulty: "easy",
            explanation: "A 'while' loop checks the condition first, so it may never execute. A 'do-while' loop always executes at least once."
        },
        {
            type: "truefalse",
            question: "The 'break' statement can be used to exit a loop.",
            correct: true,
            difficulty: "easy",
            explanation: "The 'break' statement immediately exits the current loop or switch statement."
        },
        // Fill in the Blanks for Loops
        {
            type: "fillblank",
            question: "Complete the for loop to iterate from 0 to 4:",
            code: "for (int i = 0; i _____ 5; i++)",
            correct: ["<"],
            difficulty: "easy",
            explanation: "Use '<' to iterate while i is less than 5 (0,1,2,3,4)."
        },
        {
            type: "fillblank",
            question: "Complete the code to exit a loop early:",
            code: "if (x == 10) _____;",
            correct: ["break"],
            difficulty: "easy",
            explanation: "Use 'break' to exit a loop immediately."
        },
        {
            type: "fillblank",
            question: "Complete the code to skip to the next iteration:",
            code: "if (x < 0) _____;",
            correct: ["continue"],
            difficulty: "medium",
            explanation: "Use 'continue' to skip the current iteration and move to the next one."
        },
        // Output questions for Loops
        {
            type: "output",
            question: "What is the output of this code?",
            code: "for (int i = 0; i < 3; i++) {\n    System.out.print(i);\n}",
            correct: ["012"],
            difficulty: "easy",
            explanation: "The loop prints 0, 1, 2 without newlines, resulting in '012'."
        },
        {
            type: "output",
            question: "What is the output of this code?",
            code: "int count = 0;\nwhile (count < 3) {\n    count++;\n}\nSystem.out.println(count);",
            correct: ["3"],
            difficulty: "medium",
            explanation: "The loop increments count until it's 3. After the loop, count is 3."
        }
    ],
    arrays: [
        {
            question: "How do you declare an integer array in Java?",
            options: ["int arr[];", "int[] arr;", "Both A and B", "array int arr;"],
            correct: 2,
            difficulty: "easy",
            explanation: "Both int arr[] and int[] arr are valid array declarations in Java."
        },
        {
            question: "What is the index of the first element in an array?",
            options: ["0", "1", "-1", "It depends"],
            correct: 0,
            difficulty: "easy",
            explanation: "Arrays in Java are 0-indexed. The first element is at index 0."
        },
        {
            question: "What is the output?",
            code: "int[] nums = {10, 20, 30, 40, 50};\nSystem.out.println(nums[2]);",
            options: ["10", "20", "30", "40"],
            correct: 2,
            difficulty: "easy",
            explanation: "Index 2 is the third element: nums[0]=10, nums[1]=20, nums[2]=30."
        },
        {
            question: "How do you get the length of an array named 'arr'?",
            options: ["arr.length()", "arr.size()", "arr.length", "length(arr)"],
            correct: 2,
            difficulty: "easy",
            explanation: "Arrays have a 'length' property (not a method), accessed as arr.length."
        },
        {
            question: "What happens if you access an array index out of bounds?",
            options: ["Returns null", "Returns 0", "ArrayIndexOutOfBoundsException", "Wraps around"],
            correct: 2,
            difficulty: "medium",
            explanation: "Accessing an invalid index throws ArrayIndexOutOfBoundsException at runtime."
        },
        {
            question: "How do you create a 2D array with 3 rows and 4 columns?",
            options: ["int[][] arr = new int[3][4];", "int arr[3][4];", "int[3][4] arr;", "int arr = new int[3,4];"],
            correct: 0,
            difficulty: "medium",
            explanation: "new int[rows][columns] creates a 2D array. new int[3][4] = 3 rows, 4 columns."
        },
        {
            question: "What is the output?",
            code: "int[] arr = {1, 2, 3};\nSystem.out.println(arr.length);",
            options: ["2", "3", "4", "Error"],
            correct: 1,
            difficulty: "easy",
            explanation: "The array has 3 elements, so arr.length returns 3."
        },
        {
            question: "Which loop is best for iterating through all array elements?",
            options: ["while loop", "do-while loop", "for-each loop", "None of these"],
            correct: 2,
            difficulty: "medium",
            explanation: "The for-each loop (for (type var : array)) is designed for iterating through arrays."
        },
        {
            question: "What is the output?",
            code: "int[][] matrix = {{1,2}, {3,4}, {5,6}};\nSystem.out.println(matrix[1][0]);",
            options: ["1", "2", "3", "4"],
            correct: 2,
            difficulty: "medium",
            explanation: "matrix[1] is the second row {3,4}, and [0] is its first element: 3."
        },
        {
            question: "What is the default value of elements in a new int array?",
            options: ["null", "0", "undefined", "-1"],
            correct: 1,
            difficulty: "easy",
            explanation: "Numeric array elements default to 0, boolean to false, objects to null."
        },
        // True/False questions for Arrays
        {
            type: "truefalse",
            question: "Arrays in Java have a fixed size once created.",
            correct: true,
            difficulty: "easy",
            explanation: "Once an array is created in Java, its size cannot be changed. Use ArrayList for dynamic sizing."
        },
        {
            type: "truefalse",
            question: "The first index of an array in Java is 1.",
            correct: false,
            difficulty: "easy",
            explanation: "Array indices in Java start at 0, not 1. The first element is at index 0."
        },
        // Fill in the Blanks for Arrays
        {
            type: "fillblank",
            question: "Complete the code to create a new array of 5 integers:",
            code: "int[] numbers = _____ int[5];",
            correct: ["new"],
            difficulty: "easy",
            explanation: "Use 'new' keyword to create a new array instance."
        },
        {
            type: "fillblank",
            question: "Complete the code to get the length of an array:",
            code: "int size = myArray._____;",
            correct: ["length"],
            difficulty: "easy",
            explanation: "Use the 'length' property to get the size of an array."
        },
        {
            type: "fillblank",
            question: "Complete the enhanced for loop:",
            code: "for (int num _____ numbers) { }",
            correct: [":"],
            difficulty: "medium",
            explanation: "Use ':' (colon) in enhanced for loops to iterate over arrays/collections."
        },
        // Output questions for Arrays
        {
            type: "output",
            question: "What is the output of this code?",
            code: "int[] arr = {10, 20, 30};\nSystem.out.println(arr[1]);",
            correct: ["20"],
            difficulty: "easy",
            explanation: "Array index starts at 0. arr[1] is the second element, which is 20."
        },
        {
            type: "output",
            question: "What is the output of this code?",
            code: "String s = \"Hello\";\nSystem.out.println(s.length());",
            correct: ["5"],
            difficulty: "easy",
            explanation: "'Hello' has 5 characters, so length() returns 5."
        }
    ],
    methods: [
        {
            question: "What keyword is used to return a value from a method?",
            options: ["send", "return", "output", "give"],
            correct: 1,
            difficulty: "easy",
            explanation: "The 'return' keyword sends a value back to the caller and exits the method."
        },
        {
            question: "What does 'void' mean in a method declaration?",
            options: ["Returns null", "Returns nothing", "Returns 0", "Invalid method"],
            correct: 1,
            difficulty: "easy",
            explanation: "void indicates the method doesn't return any value."
        },
        {
            question: "What is the output?",
            code: "public static int add(int a, int b) {\n    return a + b;\n}\n// In main:\nSystem.out.println(add(3, 4));",
            options: ["3", "4", "7", "34"],
            correct: 2,
            difficulty: "easy",
            explanation: "The method adds 3 + 4 and returns 7."
        },
        {
            question: "What is method overloading?",
            options: ["Too many methods", "Same name, different parameters", "Calling a method multiple times", "Method error"],
            correct: 1,
            difficulty: "medium",
            explanation: "Overloading means multiple methods with the same name but different parameter lists."
        },
        {
            question: "What is recursion?",
            options: ["A loop", "A method calling itself", "Method overloading", "A type of array"],
            correct: 1,
            difficulty: "medium",
            explanation: "Recursion is when a method calls itself, typically with a base case to stop."
        },
        {
            question: "What is the output?",
            code: "public static int factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n// In main:\nSystem.out.println(factorial(4));",
            options: ["4", "10", "24", "120"],
            correct: 2,
            difficulty: "hard",
            explanation: "factorial(4) = 4 × 3 × 2 × 1 = 24"
        },
        {
            question: "What are method parameters?",
            options: ["Return values", "Input values passed to method", "Local variables", "Method names"],
            correct: 1,
            difficulty: "easy",
            explanation: "Parameters are variables that receive values when the method is called."
        },
        {
            question: "What happens if you don't return a value from a non-void method?",
            options: ["Returns 0", "Returns null", "Compilation error", "Runtime error"],
            correct: 2,
            difficulty: "medium",
            explanation: "A non-void method must return a value. Missing return causes a compilation error."
        },
        {
            question: "What is the scope of a parameter variable?",
            options: ["Entire program", "Entire class", "Only within the method", "All methods"],
            correct: 2,
            difficulty: "medium",
            explanation: "Parameters are local to the method - they only exist within that method."
        },
        {
            question: "Which is a valid method signature for overloading?",
            code: "public static int calculate(int x) { ... }",
            options: ["public static int calculate(int x)", "public static double calculate(int x)", "public static int calculate(int x, int y)", "public static int calculate(int num)"],
            correct: 2,
            difficulty: "hard",
            explanation: "Overloading requires different parameter types or count. Only option C has different parameters."
        },
        // True/False questions for Methods
        {
            type: "truefalse",
            question: "A method declared as 'void' must return a value.",
            correct: false,
            difficulty: "easy",
            explanation: "A 'void' method does not return any value. The 'void' keyword means 'no return type'."
        },
        {
            type: "truefalse",
            question: "Method overloading allows methods with the same name but different parameters.",
            correct: true,
            difficulty: "medium",
            explanation: "Overloading means having multiple methods with the same name but different parameter types or counts."
        },
        // Fill in the Blanks for Methods
        {
            type: "fillblank",
            question: "Complete the method signature that returns nothing:",
            code: "public static _____ greet() { }",
            correct: ["void"],
            difficulty: "easy",
            explanation: "Use 'void' for methods that don't return a value."
        },
        {
            type: "fillblank",
            question: "Complete the code to return a value from a method:",
            code: "public static int add(int a, int b) {\n    _____ a + b;\n}",
            correct: ["return"],
            difficulty: "easy",
            explanation: "Use 'return' keyword to send a value back from a method."
        },
        // Output questions for Methods
        {
            type: "output",
            question: "What is the output of this code?",
            code: "public static int multiply(int x, int y) {\n    return x * y;\n}\n// In main:\nSystem.out.println(multiply(4, 5));",
            correct: ["20"],
            difficulty: "easy",
            explanation: "4 * 5 = 20. The method returns the product."
        },
        {
            type: "output",
            question: "What is the output of this code?",
            code: "public static int square(int n) {\n    return n * n;\n}\n// In main:\nSystem.out.println(square(7));",
            correct: ["49"],
            difficulty: "easy",
            explanation: "7 * 7 = 49. The method returns the square of the number."
        }
    ],
    mixed: []
};

// Shuffle a copy so retries do not change the question bank.
function shuffleQuestions(questions) {
    const shuffled = [...questions];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function generateMixedQuiz() {
    return shuffleQuestions(['basics', 'selection', 'loops', 'arrays', 'methods']
        .flatMap(topic => shuffleQuestions(quizData[topic]).slice(0, 3)));
}

let currentQuiz = [];
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = [];
let currentTopic = '';
let selectedAnswer = null;
let isAnswerSubmitted = false;

function quizElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

// Java tokens and predicted output are case-sensitive. Only trim surrounding
// whitespace; alternative valid answers are explicitly listed in the question.
function isQuizAnswerCorrect(question, answer) {
    if (answer === null || answer === undefined) return false;
    if (question.type === 'truefalse') return (answer === 0) === question.correct;
    if (question.type === 'fillblank' || question.type === 'output') {
        const accepted = Array.isArray(question.correct) ? question.correct : [question.correct];
        return accepted.includes(String(answer).trim());
    }
    return answer === question.correct;
}

function startQuiz(topic) {
    if (!Object.prototype.hasOwnProperty.call(quizData, topic)) return;
    currentTopic = topic;
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = [];
    currentQuiz = topic === 'mixed' ? generateMixedQuiz() : shuffleQuestions(quizData[topic]);
    document.getElementById('quiz-topics').style.display = 'none';
    document.getElementById('quiz-container').style.display = 'block';
    document.getElementById('quiz-results').style.display = 'none';
    loadQuestion();
}

function loadQuestion() {
    const question = currentQuiz[currentQuestionIndex];
    if (!question) return;
    const questionType = question.type || 'multiple';
    selectedAnswer = null;
    isAnswerSubmitted = false;
    document.getElementById('question-number').textContent =
        `Question ${currentQuestionIndex + 1} of ${currentQuiz.length}`;
    document.getElementById('score-display').textContent = `Score: ${score}`;
    document.getElementById('progress-fill').style.width =
        `${(currentQuestionIndex / currentQuiz.length) * 100}%`;
    const difficulty = document.getElementById('difficulty-badge');
    difficulty.textContent = question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);
    difficulty.className = `difficulty-badge ${question.difficulty}`;
    const questionHeading = document.getElementById('question-text');
    questionHeading.textContent = question.question;
    document.getElementById('question-code').style.display = question.code ? 'block' : 'none';
    document.getElementById('code-content').textContent = question.code || '';
    const optionsContainer = document.getElementById('answer-options');
    optionsContainer.replaceChildren();

    if (questionType === 'fillblank' || questionType === 'output') {
        const wrapper = quizElement('div', 'text-input-wrapper');
        const label = quizElement('label', 'answer-input-label',
            questionType === 'output' ? 'Program output' : 'Missing Java code');
        label.htmlFor = 'text-answer-input';
        const input = quizElement('input', 'text-answer-input');
        input.type = 'text';
        input.id = 'text-answer-input';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.setAttribute('aria-describedby', 'question-text answer-input-hint');
        const hint = quizElement('span', 'input-hint', questionType === 'output'
            ? 'Enter exactly what the code outputs. Capitalization matters.'
            : 'Fill in the missing code. Java is case-sensitive.');
        hint.id = 'answer-input-hint';
        input.addEventListener('input', () => {
            if (isAnswerSubmitted) return;
            selectedAnswer = input.value.trim();
            document.getElementById('btn-submit').disabled = selectedAnswer === '';
        });
        input.addEventListener('keydown', event => {
            if (event.key === 'Enter' && selectedAnswer && !isAnswerSubmitted) {
                event.preventDefault();
                submitAnswer();
            }
        });
        wrapper.append(label, input, hint);
        optionsContainer.appendChild(wrapper);
    } else {
        const group = quizElement('fieldset', 'quiz-answer-group');
        group.setAttribute('aria-describedby', 'question-text');
        group.appendChild(quizElement('legend', 'answer-group-label', 'Choose one answer'));
        const choices = questionType === 'truefalse' ? ['True', 'False'] : question.options;
        choices.forEach((choice, index) => {
            const label = quizElement('label', `answer-option${questionType === 'truefalse' ? ' tf-option' : ''}`);
            const radio = quizElement('input', 'answer-radio');
            radio.type = 'radio';
            radio.name = 'quiz-answer';
            radio.value = String(index);
            radio.id = `quiz-answer-${index}`;
            radio.addEventListener('change', () => selectAnswer(index));
            const letter = quizElement('span', 'option-letter', String.fromCharCode(65 + index));
            letter.setAttribute('aria-hidden', 'true');
            const icon = quizElement('span', 'option-icon');
            icon.setAttribute('aria-hidden', 'true');
            label.append(radio, letter, quizElement('span', 'option-text', choice), icon);
            group.appendChild(label);
        });
        optionsContainer.appendChild(group);
    }
    document.getElementById('feedback-box').style.display = 'none';
    document.getElementById('quiz-status').textContent = '';
    const submit = document.getElementById('btn-submit');
    submit.disabled = true;
    submit.style.display = 'inline-block';
    const next = document.getElementById('btn-next');
    next.style.display = 'none';
    next.textContent = currentQuestionIndex === currentQuiz.length - 1 ? 'See Results' : 'Next Question';
    questionHeading.focus();
}

function selectAnswer(index) {
    if (isAnswerSubmitted) return;
    const options = document.querySelectorAll('#answer-options .answer-option');
    if (!Number.isInteger(index) || !options[index]) return;
    options.forEach((option, optionIndex) => {
        option.classList.toggle('selected', optionIndex === index);
        option.querySelector('input').checked = optionIndex === index;
    });
    selectedAnswer = index;
    document.getElementById('btn-submit').disabled = false;
}

function submitAnswer() {
    if (selectedAnswer === null || selectedAnswer === '' || isAnswerSubmitted) return;
    const question = currentQuiz[currentQuestionIndex];
    if (!question) return;
    isAnswerSubmitted = true;
    const questionType = question.type || 'multiple';
    const isCorrect = isQuizAnswerCorrect(question, selectedAnswer);
    let userAnswerText;
    let correctAnswerText;
    if (questionType === 'fillblank' || questionType === 'output') {
        userAnswerText = selectedAnswer.trim();
        correctAnswerText = Array.isArray(question.correct) ? question.correct[0] : question.correct;
        const input = document.getElementById('text-answer-input');
        input.disabled = true;
        input.classList.add(isCorrect ? 'correct' : 'incorrect');
        input.setAttribute('aria-invalid', String(!isCorrect));
        const display = quizElement('div', `correct-answer-display ${isCorrect ? 'is-correct' : 'is-incorrect'}`);
        display.appendChild(document.createTextNode(isCorrect ? 'Correct!' : 'Correct answer: '));
        if (!isCorrect) display.appendChild(quizElement('code', '', correctAnswerText));
        document.querySelector('.text-input-wrapper').appendChild(display);
    } else {
        const choices = questionType === 'truefalse' ? ['True', 'False'] : question.options;
        const correctIndex = questionType === 'truefalse' ? (question.correct ? 0 : 1) : question.correct;
        userAnswerText = choices[selectedAnswer];
        correctAnswerText = choices[correctIndex];
        document.querySelectorAll('#answer-options .answer-option').forEach((option, index) => {
            option.classList.add('disabled');
            option.querySelector('input').disabled = true;
            if (index === selectedAnswer) {
                option.classList.add(isCorrect ? 'correct' : 'incorrect');
                option.querySelector('.option-icon').textContent = isCorrect ? '?' : '?';
            }
            if (!isCorrect && index === correctIndex) {
                option.classList.add('show-correct');
                option.querySelector('.option-icon').textContent = '?';
            }
        });
    }
    if (isCorrect) score++;
    userAnswers.push({ question: question.question, userAnswer: userAnswerText, correctAnswer: correctAnswerText, isCorrect });
    showFeedback(isCorrect, question.explanation, correctAnswerText);
    document.getElementById('btn-submit').style.display = 'none';
    const next = document.getElementById('btn-next');
    next.style.display = 'inline-block';
    document.getElementById('score-display').textContent = `Score: ${score}`;
    next.focus();
}

function showFeedback(isCorrect, explanation, correctAnswer) {
    const box = document.getElementById('feedback-box');
    box.style.display = 'flex';
    box.className = `feedback-box ${isCorrect ? 'correct' : 'incorrect'}`;
    document.getElementById('feedback-icon').textContent = isCorrect ? '?' : '?';
    const title = isCorrect ? 'Correct!' : 'Incorrect';
    const message = isCorrect ? explanation : `Correct answer: ${correctAnswer}. ${explanation}`;
    document.getElementById('feedback-text').replaceChildren(
        quizElement('h3', '', title), quizElement('p', '', message));
    document.getElementById('quiz-status').textContent = `${title} ${message}`;
}

function nextQuestion() {
    if (!isAnswerSubmitted || currentQuestionIndex >= currentQuiz.length) return;
    currentQuestionIndex++;
    if (currentQuestionIndex >= currentQuiz.length) showResults();
    else loadQuestion();
}

function showResults() {
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('quiz-results').style.display = 'block';
    document.getElementById('quiz-status').textContent = '';
    const percentage = Math.round((score / currentQuiz.length) * 100);
    const outcomes = percentage >= 90
        ? ['A+', 'Excellent!', "Outstanding performance! You've mastered this topic!", 'excellent']
        : percentage >= 70
        ? ['B+', 'Great Job!', 'Good work! You have a solid understanding.', 'good']
        : percentage >= 50
        ? ['C', 'Keep Learning!', "You're getting there! Review the topics you missed.", 'average']
        : ['F', 'Keep Practicing!', "Don't give up! Review the lessons and try again.", 'needs-work'];
    document.getElementById('results-icon').textContent = outcomes[0];
    const title = document.getElementById('results-title');
    title.textContent = outcomes[1];
    const message = document.getElementById('score-message');
    message.textContent = outcomes[2];
    message.className = `score-message ${outcomes[3]}`;
    document.getElementById('score-percentage').textContent = `${percentage}%`;
    document.getElementById('score-details').textContent =
        `You got ${score} out of ${currentQuiz.length} questions correct`;
    const reviewList = document.getElementById('review-list');
    reviewList.replaceChildren();
    userAnswers.forEach((answer, index) => {
        const item = quizElement('div', `review-item ${answer.isCorrect ? 'correct' : 'incorrect'}`);
        const icon = quizElement('span', 'review-icon', answer.isCorrect ? '?' : '?');
        icon.setAttribute('aria-hidden', 'true');
        const content = quizElement('div', 'review-content');
        content.appendChild(quizElement('div', 'review-question', `${index + 1}. ${answer.question}`));
        content.appendChild(quizElement('div', 'review-outcome', answer.isCorrect ? 'Correct' : 'Incorrect'));
        const response = quizElement('div', 'review-answer');
        response.append(document.createTextNode('Your answer: '),
            quizElement('span', answer.isCorrect ? 'correct-answer' : 'user-answer', answer.userAnswer));
        if (!answer.isCorrect) {
            response.append(document.createElement('br'), document.createTextNode('Correct answer: '),
                quizElement('span', 'correct-answer', answer.correctAnswer));
        }
        content.appendChild(response);
        item.append(icon, content);
        reviewList.appendChild(item);
    });
    title.focus();
}

function retryQuiz() {
    startQuiz(currentTopic);
}

function showTopics() {
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('quiz-results').style.display = 'none';
    document.getElementById('quiz-topics').style.display = 'block';
    document.getElementById('quiz-status').textContent = '';
    document.querySelector(`.topic-card[data-topic="${currentTopic}"]`)?.focus();
}

function quitQuiz() {
    if (confirm('Are you sure you want to quit? Your progress will be lost.')) showTopics();
}
