export interface EvaluatorSample {
  id: string;
  label: string;
  subjectHint: string;
  examName: string;
  totalMarks: number;
  questionPaper: string;
  answerScript: string;
  answerKey: string;
}

export const EVALUATOR_SAMPLES: EvaluatorSample[] = [
  {
    id: 'dsa',
    label: 'Data Structures',
    subjectHint: 'data structure',
    examName: 'DSA Internal Test',
    totalMarks: 40,
    questionPaper: `Data Structures and Algorithms
Internal Test - Semester 3
Total Marks: 40

Q1. Define a stack. Explain push and pop operations with examples.
Q2. What is the difference between arrays and linked lists? Explain any three differences.
Q3. Explain the working of binary search algorithm. Write the steps involved.
Q4. What is a queue? Explain enqueue and dequeue operations.
Q5. Define recursion. Write a recursive function to calculate factorial of a number.`,
    answerScript: `Ans1. A stack is a linear data structure that follows the Last In First Out (LIFO) principle. The push operation adds an element to the top of the stack, and the pop operation removes the topmost element. For example, pushing 5, 10, 15 results in a stack where 15 is at the top. Popping removes 15 first.

Ans2. Arrays and linked lists differ in memory allocation. Arrays use contiguous memory while linked lists use non-contiguous memory with pointers. Arrays have fixed size but linked lists are dynamic. In arrays, access is direct using index in constant time, but linked lists require traversal from the head.

Ans3. Binary search works on sorted arrays by repeatedly dividing the search range. First, find the middle element. If it matches the target, return. If target is smaller, search the left half. If larger, search the right half. Repeat until found or range is empty. Time complexity is O(log n).

Ans4. A queue is a FIFO data structure.`,
    answerKey: `Ans1. Stack: LIFO structure. Push adds to top, pop removes from top. Example with 5,10,15. Keywords: LIFO, push, pop, top, stack.
Ans2. Array: contiguous, fixed, direct access O(1). Linked list: non-contiguous, dynamic, traversal O(n), pointers. Keywords: memory, contiguous, fixed, dynamic, pointer, access.
Ans3. Binary search: sorted array, middle element, divide, left/right, O(log n). Keywords: sorted, middle, divide, log n, search.
Ans4. Queue: FIFO, enqueue adds rear, dequeue removes front. Keywords: FIFO, enqueue, dequeue, rear, front.
Ans5. Recursion: function calling itself, base case, factorial. Keywords: recursion, base case, factorial, call.`,
  },
  {
    id: 'dbms',
    label: 'Database Systems',
    subjectHint: 'database',
    examName: 'DBMS Internal Test',
    totalMarks: 40,
    questionPaper: `Database Management Systems
Internal Test - Semester 4
Total Marks: 40

Q1. Define normalization. Explain first normal form and second normal form with examples.
Q2. What is a primary key and a foreign key? Explain the difference with an example.
Q3. Explain the ACID properties of a transaction.
Q4. What is an SQL join? Explain inner join and left outer join.`,
    answerScript: `Ans1. Normalization is the process of organising data in tables to reduce redundancy and avoid update anomalies. First normal form requires atomic values and no repeating groups. Second normal form requires that every non-key attribute depends on the whole primary key, so partial dependencies are removed. For example, a student table with repeated course names is split into separate tables.

Ans2. A primary key uniquely identifies each row in a table and cannot be null. A foreign key is a column that refers to the primary key of another table, which links the two tables. For example, the order table holds a customer_id that refers to the customer table.

Ans3. ACID stands for Atomicity, Consistency, Isolation and Durability. Atomicity means a transaction either completes fully or not at all. Consistency keeps the database in a valid state. Isolation keeps concurrent transactions from interfering. Durability means committed data survives failures.

Ans4. A join combines rows from two tables based on a related column. An inner join returns only matching rows. A left outer join returns all rows from the left table and matching rows from the right.`,
    answerKey: `Ans1. Normalization: reduce redundancy and anomalies. 1NF: atomic values, no repeating groups. 2NF: no partial dependency on a composite key. Keywords: normalization, redundancy, 1NF, 2NF, partial dependency, atomic.
Ans2. Primary key: unique, not null, identifies a row. Foreign key: references the primary key of another table. Keywords: primary key, foreign key, unique, reference, relationship.
Ans3. ACID: atomicity, consistency, isolation, durability. Keywords: atomicity, consistency, isolation, durability, transaction, commit.
Ans4. Join: combines tables on a related column. Inner join: matching rows only. Left outer join: all left rows plus matches. Keywords: join, inner, outer, left, matching, rows.`,
  },
  {
    id: 'os',
    label: 'Operating Systems',
    subjectHint: 'operating',
    examName: 'OS Internal Test',
    totalMarks: 40,
    questionPaper: `Operating Systems
Internal Test - Semester 5
Total Marks: 40

Q1. What is a process? Explain the states of a process with a diagram.
Q2. Differentiate between a process and a thread.
Q3. Explain the working of the Round Robin CPU scheduling algorithm with an example.
Q4. What is deadlock? State the four necessary conditions for deadlock.`,
    answerScript: `Ans1. A process is a program in execution. A process moves through states: new, ready, running, waiting and terminated. It moves from ready to running when the scheduler picks it, and from running to waiting when it requests input or I/O.

Ans2. A process has its own memory space, while threads share the memory of their parent process. Creating a thread is cheaper than creating a process. Threads within one process can communicate easily through shared variables.

Ans3. Round Robin gives each process a fixed time quantum in turn. If a process does not finish within its quantum, it is moved to the back of the ready queue. For example, with a quantum of 4 units, three processes run in cycles until all complete.

Ans4. Deadlock happens when processes wait forever for resources held by each other. The necessary conditions are mutual exclusion, hold and wait, no preemption and circular wait.`,
    answerKey: `Ans1. Process: program in execution. States: new, ready, running, waiting, terminated. Keywords: process, states, ready, running, waiting, scheduler.
Ans2. Process: own memory. Thread: shares memory, lighter weight. Keywords: thread, shared memory, lightweight, process, memory.
Ans3. Round robin: time quantum, ready queue, cyclic, fair. Keywords: quantum, time slice, ready queue, cycle, fair.
Ans4. Deadlock: circular wait for resources. Conditions: mutual exclusion, hold and wait, no preemption, circular wait. Keywords: deadlock, mutual exclusion, hold and wait, preemption, circular wait.`,
  },
  {
    id: 'cn',
    label: 'Computer Networks',
    subjectHint: 'network',
    examName: 'Networks Internal Test',
    totalMarks: 40,
    questionPaper: `Computer Networks
Internal Test - Semester 5
Total Marks: 40

Q1. Explain the layers of the OSI model with their functions.
Q2. What is the difference between TCP and UDP?
Q3. What is IP addressing? Explain IPv4 classes briefly.
Q4. Explain the working of the DNS protocol.`,
    answerScript: `Ans1. The OSI model has seven layers: physical, data link, network, transport, session, presentation and application. The network layer handles routing between networks, and the transport layer handles end to end delivery.

Ans2. TCP is connection oriented and reliable, and it guarantees ordered delivery. UDP is connectionless and faster, but it does not guarantee delivery. TCP is used for web browsing, while UDP is used for streaming and DNS queries.

Ans3. An IP address identifies a device on a network. IPv4 uses 32 bits and is divided into classes A, B, C, D and E. Class A is used for very large networks, and class C for small networks.

Ans4. DNS translates domain names into IP addresses. A client sends a query to a DNS server, which looks up the name and returns the IP address.`,
    answerKey: `Ans1. OSI: seven layers: physical, data link, network, transport, session, presentation, application. Keywords: layers, physical, network, transport, application, routing.
Ans2. TCP: connection oriented, reliable, ordered. UDP: connectionless, fast, no delivery guarantee. Keywords: TCP, UDP, reliable, connection, connectionless, delivery.
Ans3. IP address: identifies a host. IPv4: 32 bits, classes A to E. Keywords: IP address, IPv4, 32 bits, class, network.
Ans4. DNS: domain name to IP address, query, resolver. Keywords: DNS, domain, IP address, query, server.`,
  },
];
