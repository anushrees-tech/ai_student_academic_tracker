import type {
  Subject,
  StudentProfile,
  Assignment,
  ExamSchedule,
  QuizAttempt,
  AssessmentMark,
  EvaluationReport,
  StudyNote,
} from '@/types';

export const studentProfile: StudentProfile = {
  name: 'Arjun Sharma',
  email: 'arjun.sharma@bca.edu',
  rollNo: 'BCA2021034',
  university: "St. Xavier's College",
  currentSemester: 5,
  academicYear: '2025-2026',
  avatarColor: 'brand',
};

export const subjects: Subject[] = [
  // Semester 1
  {
    id: 'sub-c-101',
    name: 'Programming in C',
    code: 'BCA-101',
    semester: 1,
    credits: 4,
    status: 'completed',
    description: 'Fundamentals of C programming, data types, control structures, functions, arrays, pointers, and file handling.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Introduction to C', topics: [
        { id: 't1', name: 'History and Features of C', status: 'revised' },
        { id: 't2', name: 'Structure of a C Program', status: 'revised' },
        { id: 't3', name: 'Compilation Process', status: 'revised' },
      ]},
      { id: 'u2', name: 'Data Types and Operators', topics: [
        { id: 't1', name: 'Variables and Constants', status: 'revised' },
        { id: 't2', name: 'Operators and Expressions', status: 'revised' },
      ]},
      { id: 'u3', name: 'Control Structures', topics: [
        { id: 't1', name: 'if-else Statements', status: 'revised' },
        { id: 't2', name: 'Loops', status: 'revised' },
        { id: 't3', name: 'switch-case', status: 'revised' },
      ]},
      { id: 'u4', name: 'Functions and Arrays', topics: [
        { id: 't1', name: 'User-defined Functions', status: 'revised' },
        { id: 't2', name: 'Recursion', status: 'revised' },
        { id: 't3', name: 'One-dimensional Arrays', status: 'revised' },
        { id: 't4', name: 'Multi-dimensional Arrays', status: 'revised' },
      ]},
      { id: 'u5', name: 'Pointers and File Handling', topics: [
        { id: 't1', name: 'Pointer Basics', status: 'revised' },
        { id: 't2', name: 'Pointer Arithmetic', status: 'revised' },
        { id: 't3', name: 'File I/O Operations', status: 'revised' },
      ]},
    ],
  },
  {
    id: 'sub-math-102',
    name: 'Discrete Mathematics',
    code: 'BCA-102',
    semester: 1,
    credits: 3,
    status: 'completed',
    description: 'Set theory, logic, relations, functions, combinatorics, graph theory, and mathematical proofs for computer science.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Set Theory and Logic', topics: [
        { id: 't1', name: 'Sets and Operations', status: 'revised' },
        { id: 't2', name: 'Propositional Logic', status: 'revised' },
        { id: 't3', name: 'Predicate Logic', status: 'revised' },
      ]},
      { id: 'u2', name: 'Relations and Functions', topics: [
        { id: 't1', name: 'Properties of Relations', status: 'revised' },
        { id: 't2', name: 'Equivalence Relations', status: 'revised' },
        { id: 't3', name: 'Functions and Composition', status: 'revised' },
      ]},
      { id: 'u3', name: 'Combinatorics', topics: [
        { id: 't1', name: 'Permutations and Combinations', status: 'revised' },
        { id: 't2', name: 'Pigeonhole Principle', status: 'revised' },
      ]},
      { id: 'u4', name: 'Graph Theory', topics: [
        { id: 't1', name: 'Graphs and Trees', status: 'revised' },
        { id: 't2', name: 'Euler and Hamiltonian Paths', status: 'revised' },
      ]},
    ],
  },
  // Semester 2
  {
    id: 'sub-ds-201',
    name: 'Data Structures',
    code: 'BCA-201',
    semester: 2,
    credits: 4,
    status: 'completed',
    description: 'Linear and non-linear data structures, algorithms, sorting, searching, and complexity analysis.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Introduction to Data Structures', topics: [
        { id: 't1', name: 'Classification of Data Structures', status: 'revised' },
        { id: 't2', name: 'Algorithm Complexity', status: 'revised' },
        { id: 't3', name: 'Big-O Notation', status: 'revised' },
      ]},
      { id: 'u2', name: 'Arrays and Linked Lists', topics: [
        { id: 't1', name: 'Singly Linked Lists', status: 'revised' },
        { id: 't2', name: 'Doubly Linked Lists', status: 'revised' },
        { id: 't3', name: 'Circular Linked Lists', status: 'revised' },
      ]},
      { id: 'u3', name: 'Stacks and Queues', topics: [
        { id: 't1', name: 'Stack Operations', status: 'revised' },
        { id: 't2', name: 'Queue Operations', status: 'revised' },
        { id: 't3', name: 'Applications of Stacks', status: 'revised' },
      ]},
      { id: 'u4', name: 'Trees and Graphs', topics: [
        { id: 't1', name: 'Binary Trees', status: 'revised' },
        { id: 't2', name: 'BST', status: 'revised' },
        { id: 't3', name: 'Graph Traversal', status: 'revised' },
      ]},
      { id: 'u5', name: 'Sorting and Searching', topics: [
        { id: 't1', name: 'Bubble, Selection, Insertion Sort', status: 'revised' },
        { id: 't2', name: 'Quick and Merge Sort', status: 'revised' },
        { id: 't3', name: 'Linear and Binary Search', status: 'revised' },
      ]},
    ],
  },
  // Semester 3
  {
    id: 'sub-oop-301',
    name: 'OOP with C++',
    code: 'BCA-301',
    semester: 3,
    credits: 4,
    status: 'completed',
    description: 'Object-oriented programming concepts using C++: classes, inheritance, polymorphism, templates, and STL.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'OOP Concepts', topics: [
        { id: 't1', name: 'Principles of OOP', status: 'revised' },
        { id: 't2', name: 'Classes and Objects', status: 'revised' },
        { id: 't3', name: 'Constructors and Destructors', status: 'revised' },
      ]},
      { id: 'u2', name: 'Inheritance', topics: [
        { id: 't1', name: 'Single and Multiple Inheritance', status: 'revised' },
        { id: 't2', name: 'Virtual Functions', status: 'revised' },
        { id: 't3', name: 'Abstract Classes', status: 'revised' },
      ]},
      { id: 'u3', name: 'Polymorphism and Templates', topics: [
        { id: 't1', name: 'Function Overloading', status: 'revised' },
        { id: 't2', name: 'Operator Overloading', status: 'revised' },
        { id: 't3', name: 'Templates', status: 'revised' },
      ]},
      { id: 'u4', name: 'Exception Handling and STL', topics: [
        { id: 't1', name: 'Exception Handling', status: 'revised' },
        { id: 't2', name: 'STL Containers', status: 'revised' },
        { id: 't3', name: 'Iterators and Algorithms', status: 'revised' },
      ]},
    ],
  },
  {
    id: 'sub-cg-303',
    name: 'Computer Graphics',
    code: 'BCA-303',
    semester: 3,
    credits: 3,
    status: 'completed',
    description: 'Graphics primitives, 2D/3D transformations, rendering, lighting models, and animation fundamentals.',
    color: 'warning',
    units: [
      { id: 'u1', name: 'Graphics Fundamentals', topics: [
        { id: 't1', name: 'Display Devices', status: 'revised' },
        { id: 't2', name: 'Coordinate Systems', status: 'revised' },
        { id: 't3', name: 'Pixels and Resolution', status: 'revised' },
      ]},
      { id: 'u2', name: '2D Graphics', topics: [
        { id: 't1', name: 'Line Drawing Algorithms', status: 'revised' },
        { id: 't2', name: 'Circle Drawing Algorithms', status: 'revised' },
        { id: 't3', name: '2D Transformations', status: 'revised' },
      ]},
      { id: 'u3', name: '3D Graphics', topics: [
        { id: 't1', name: '3D Transformations', status: 'revised' },
        { id: 't2', name: 'Projection', status: 'revised' },
        { id: 't3', name: 'Hidden Surface Removal', status: 'revised' },
      ]},
      { id: 'u4', name: 'Lighting and Rendering', topics: [
        { id: 't1', name: 'Illumination Models', status: 'revised' },
        { id: 't2', name: 'Shading', status: 'revised' },
        { id: 't3', name: 'Ray Tracing', status: 'revised' },
      ]},
    ],
  },
  {
    id: 'sub-dbms-302',
    name: 'Database Management Systems',
    code: 'BCA-302',
    semester: 3,
    credits: 4,
    status: 'completed',
    description: 'Database concepts, ER modeling, normalization, SQL, transactions, and database design.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Database Fundamentals', topics: [
        { id: 't1', name: 'DBMS Architecture', status: 'revised' },
        { id: 't2', name: 'Data Models', status: 'revised' },
      ]},
      { id: 'u2', name: 'ER Model and Normalization', topics: [
        { id: 't1', name: 'Entity-Relationship Model', status: 'revised' },
        { id: 't2', name: 'Normal Forms (1NF to BCNF)', status: 'revised' },
      ]},
      { id: 'u3', name: 'SQL', topics: [
        { id: 't1', name: 'DDL and DML Commands', status: 'revised' },
        { id: 't2', name: 'Joins and Subqueries', status: 'revised' },
        { id: 't3', name: 'Views and Indexes', status: 'revised' },
      ]},
      { id: 'u4', name: 'Transactions and Concurrency', topics: [
        { id: 't1', name: 'ACID Properties', status: 'revised' },
        { id: 't2', name: 'Concurrency Control', status: 'revised' },
        { id: 't3', name: 'Locking Protocols', status: 'revised' },
      ]},
    ],
  },
  // Semester 4
  {
    id: 'sub-os-401',
    name: 'Operating Systems',
    code: 'BCA-401',
    semester: 4,
    credits: 4,
    status: 'completed',
    description: 'Operating system concepts: process management, memory management, file systems, and scheduling.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'OS Fundamentals', topics: [
        { id: 't1', name: 'OS Structure and Services', status: 'revised' },
        { id: 't2', name: 'System Calls', status: 'revised' },
      ]},
      { id: 'u2', name: 'Process Management', topics: [
        { id: 't1', name: 'Process Scheduling', status: 'revised' },
        { id: 't2', name: 'Inter-process Communication', status: 'revised' },
        { id: 't3', name: 'Deadlocks', status: 'revised' },
      ]},
      { id: 'u3', name: 'Memory Management', topics: [
        { id: 't1', name: 'Paging and Segmentation', status: 'revised' },
        { id: 't2', name: 'Virtual Memory', status: 'revised' },
      ]},
      { id: 'u4', name: 'File Systems', topics: [
        { id: 't1', name: 'File Organization', status: 'revised' },
        { id: 't2', name: 'Disk Scheduling', status: 'revised' },
      ]},
    ],
  },
  {
    id: 'sub-cn-402',
    name: 'Computer Networks',
    code: 'BCA-402',
    semester: 4,
    credits: 4,
    status: 'completed',
    description: 'Network fundamentals, OSI/TCP-IP models, protocols, routing, and network security basics.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Network Fundamentals', topics: [
        { id: 't1', name: 'Types of Networks', status: 'revised' },
        { id: 't2', name: 'Topologies', status: 'revised' },
      ]},
      { id: 'u2', name: 'OSI and TCP/IP Models', topics: [
        { id: 't1', name: 'OSI Layers', status: 'revised' },
        { id: 't2', name: 'TCP/IP Protocol Suite', status: 'revised' },
      ]},
      { id: 'u3', name: 'Routing and Switching', topics: [
        { id: 't1', name: 'IP Addressing', status: 'revised' },
        { id: 't2', name: 'Routing Algorithms', status: 'revised' },
      ]},
      { id: 'u4', name: 'Application Protocols', topics: [
        { id: 't1', name: 'HTTP, FTP, SMTP', status: 'revised' },
        { id: 't2', name: 'DNS and DHCP', status: 'revised' },
      ]},
    ],
  },
  {
    id: 'sub-st-403',
    name: 'Software Testing',
    code: 'BCA-403',
    semester: 4,
    credits: 3,
    status: 'completed',
    description: 'Testing principles, black-box and white-box techniques, test case design, automation, and quality assurance.',
    color: 'warning',
    units: [
      { id: 'u1', name: 'Testing Fundamentals', topics: [
        { id: 't1', name: 'Testing Principles', status: 'revised' },
        { id: 't2', name: 'Verification vs Validation', status: 'revised' },
        { id: 't3', name: 'Test Levels', status: 'revised' },
      ]},
      { id: 'u2', name: 'Black-Box Testing', topics: [
        { id: 't1', name: 'Equivalence Partitioning', status: 'revised' },
        { id: 't2', name: 'Boundary Value Analysis', status: 'revised' },
        { id: 't3', name: 'Decision Table Testing', status: 'revised' },
      ]},
      { id: 'u3', name: 'White-Box Testing', topics: [
        { id: 't1', name: 'Statement Coverage', status: 'revised' },
        { id: 't2', name: 'Branch Coverage', status: 'revised' },
        { id: 't3', name: 'Path Coverage', status: 'revised' },
      ]},
      { id: 'u4', name: 'Test Automation and QA', topics: [
        { id: 't1', name: 'Automation Tools', status: 'revised' },
        { id: 't2', name: 'Test-Driven Development', status: 'revised' },
      ]},
    ],
  },
  {
    id: 'sub-dm-404',
    name: 'Data Mining',
    code: 'BCA-404',
    semester: 4,
    credits: 3,
    status: 'completed',
    description: 'Data preprocessing, mining techniques, classification, clustering, association rules, and pattern discovery.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Data Mining Overview', topics: [
        { id: 't1', name: 'Knowledge Discovery Process', status: 'revised' },
        { id: 't2', name: 'Data Preprocessing', status: 'revised' },
      ]},
      { id: 'u2', name: 'Classification', topics: [
        { id: 't1', name: 'Decision Tree Classifiers', status: 'revised' },
        { id: 't2', name: 'Naive Bayes', status: 'revised' },
        { id: 't3', name: 'K-Nearest Neighbors', status: 'revised' },
      ]},
      { id: 'u3', name: 'Clustering', topics: [
        { id: 't1', name: 'K-Means Clustering', status: 'revised' },
        { id: 't2', name: 'Hierarchical Clustering', status: 'revised' },
      ]},
      { id: 'u4', name: 'Association Rules', topics: [
        { id: 't1', name: 'Apriori Algorithm', status: 'revised' },
        { id: 't2', name: 'FP-Growth', status: 'revised' },
      ]},
    ],
  },
  // Semester 5
  {
    id: 'sub-java-501',
    name: 'Java Programming',
    code: 'BCA-501',
    semester: 5,
    credits: 4,
    status: 'active',
    description: 'Java programming fundamentals, OOP in Java, collections, multithreading, GUI, and JDBC.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Java Fundamentals', topics: [
        { id: 't1', name: 'JVM and Bytecode', status: 'revised' },
        { id: 't2', name: 'Data Types and Operators', status: 'revised' },
        { id: 't3', name: 'Control Flow', status: 'revised' },
      ]},
      { id: 'u2', name: 'OOP in Java', topics: [
        { id: 't1', name: 'Classes and Objects', status: 'revised' },
        { id: 't2', name: 'Inheritance', status: 'learning' },
        { id: 't3', name: 'Interfaces and Packages', status: 'learning' },
      ]},
      { id: 'u3', name: 'Exception Handling and I/O', topics: [
        { id: 't1', name: 'try-catch-finally', status: 'learning' },
        { id: 't2', name: 'File I/O Streams', status: 'not-started' },
        { id: 't3', name: 'Serialization', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Collections and Generics', topics: [
        { id: 't1', name: 'Collection Framework', status: 'not-started' },
        { id: 't2', name: 'List, Set, Map', status: 'not-started' },
        { id: 't3', name: 'Generics', status: 'not-started' },
      ]},
      { id: 'u5', name: 'Multithreading and JDBC', topics: [
        { id: 't1', name: 'Thread Lifecycle', status: 'not-started' },
        { id: 't2', name: 'Synchronization', status: 'not-started' },
        { id: 't3', name: 'JDBC Database Connectivity', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-python-502',
    name: 'Python Programming',
    code: 'BCA-502',
    semester: 5,
    credits: 3,
    status: 'active',
    description: 'Python fundamentals, data structures, functions, modules, file handling, and introductory data processing.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Python Basics', topics: [
        { id: 't1', name: 'Variables and Data Types', status: 'revised' },
        { id: 't2', name: 'Operators', status: 'revised' },
        { id: 't3', name: 'Strings and Lists', status: 'revised' },
      ]},
      { id: 'u2', name: 'Control Flow and Functions', topics: [
        { id: 't1', name: 'Conditionals and Loops', status: 'revised' },
        { id: 't2', name: 'Functions and Lambda', status: 'learning' },
        { id: 't3', name: 'Recursion', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Data Structures', topics: [
        { id: 't1', name: 'Tuples and Dictionaries', status: 'not-started' },
        { id: 't2', name: 'Sets', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Modules and File Handling', topics: [
        { id: 't1', name: 'Modules and Packages', status: 'not-started' },
        { id: 't2', name: 'File Reading and Writing', status: 'not-started' },
        { id: 't3', name: 'Exception Handling', status: 'not-started' },
      ]},
      { id: 'u5', name: 'Data Processing Basics', topics: [
        { id: 't1', name: 'NumPy Fundamentals', status: 'not-started' },
        { id: 't2', name: 'Pandas Introduction', status: 'not-started' },
        { id: 't3', name: 'Data Visualization', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-web-503',
    name: 'Web Development',
    code: 'BCA-503',
    semester: 5,
    credits: 4,
    status: 'active',
    description: 'HTML5, CSS3, JavaScript, responsive design, front-end frameworks, and an introduction to back-end development.',
    color: 'warning',
    units: [
      { id: 'u1', name: 'HTML5 and CSS3', topics: [
        { id: 't1', name: 'HTML5 Semantic Tags', status: 'revised' },
        { id: 't2', name: 'CSS3 Selectors and Properties', status: 'revised' },
        { id: 't3', name: 'Flexbox and Grid', status: 'learning' },
      ]},
      { id: 'u2', name: 'JavaScript', topics: [
        { id: 't1', name: 'Variables and Functions', status: 'learning' },
        { id: 't2', name: 'DOM Manipulation', status: 'not-started' },
        { id: 't3', name: 'Events', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Front-end Frameworks', topics: [
        { id: 't1', name: 'Introduction to React', status: 'not-started' },
        { id: 't2', name: 'Components and Props', status: 'not-started' },
        { id: 't3', name: 'State Management', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Back-end Basics', topics: [
        { id: 't1', name: 'HTTP and REST', status: 'not-started' },
        { id: 't2', name: 'Node.js and Express', status: 'not-started' },
        { id: 't3', name: 'Database Integration', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-co-202',
    name: 'Computer Organization & Architecture',
    code: 'BCA-202',
    semester: 2,
    credits: 4,
    status: 'completed',
    description: 'Digital logic, computer arithmetic, CPU architecture, memory hierarchy, and input/output systems.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Digital Logic', topics: [
        { id: 't1', name: 'Boolean Algebra', status: 'revised' },
        { id: 't2', name: 'Logic Gates', status: 'revised' },
        { id: 't3', name: 'Karnaugh Maps', status: 'revised' },
      ]},
      { id: 'u2', name: 'Computer Arithmetic', topics: [
        { id: 't1', name: 'Number Systems', status: 'revised' },
        { id: 't2', name: 'Arithmetic Operations', status: 'revised' },
      ]},
      { id: 'u3', name: 'CPU Architecture', topics: [
        { id: 't1', name: 'Instruction Cycle', status: 'revised' },
        { id: 't2', name: 'Pipelining', status: 'revised' },
        { id: 't3', name: 'RISC vs CISC', status: 'revised' },
      ]},
      { id: 'u4', name: 'Memory and I/O', topics: [
        { id: 't1', name: 'Memory Hierarchy', status: 'revised' },
        { id: 't2', name: 'Cache Memory', status: 'revised' },
        { id: 't3', name: 'I/O Techniques', status: 'revised' },
      ]},
    ],
  },
  {
    id: 'sub-se-504',
    name: 'Software Engineering',
    code: 'BCA-504',
    semester: 5,
    credits: 3,
    status: 'active',
    description: 'Software development life cycle, requirement analysis, design, testing, and project management.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Software Process Models', topics: [
        { id: 't1', name: 'Waterfall Model', status: 'revised' },
        { id: 't2', name: 'Agile and Scrum', status: 'learning' },
        { id: 't3', name: 'Spiral Model', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Requirement Analysis', topics: [
        { id: 't1', name: 'Functional and Non-functional Requirements', status: 'not-started' },
        { id: 't2', name: 'SRS Document', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Software Design', topics: [
        { id: 't1', name: 'Design Principles', status: 'not-started' },
        { id: 't2', name: 'UML Diagrams', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Testing and Maintenance', topics: [
        { id: 't1', name: 'Testing Strategies', status: 'not-started' },
        { id: 't2', name: 'Unit and Integration Testing', status: 'not-started' },
        { id: 't3', name: 'Software Maintenance', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-da-505',
    name: 'Data Analytics Fundamentals',
    code: 'BCA-505',
    semester: 5,
    credits: 3,
    status: 'active',
    description: 'Data collection, cleaning, analysis, visualization, and an introduction to statistical methods.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Introduction to Data Analytics', topics: [
        { id: 't1', name: 'Types of Data', status: 'learning' },
        { id: 't2', name: 'Data Analytics Lifecycle', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Data Collection and Cleaning', topics: [
        { id: 't1', name: 'Data Sources', status: 'not-started' },
        { id: 't2', name: 'Data Cleaning Techniques', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Statistical Analysis', topics: [
        { id: 't1', name: 'Descriptive Statistics', status: 'not-started' },
        { id: 't2', name: 'Inferential Statistics', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Data Visualization', topics: [
        { id: 't1', name: 'Chart Types', status: 'not-started' },
        { id: 't2', name: 'Visualization Tools', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-wp-506',
    name: 'Web Programming',
    code: 'BCA-506',
    semester: 5,
    credits: 4,
    status: 'active',
    description: 'Server-side web development with PHP, Node.js, REST APIs, session management, and web application architecture.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Server-Side Programming', topics: [
        { id: 't1', name: 'PHP Fundamentals', status: 'learning' },
        { id: 't2', name: 'Node.js and Express', status: 'not-started' },
        { id: 't3', name: 'Form Handling', status: 'not-started' },
      ]},
      { id: 'u2', name: 'REST APIs', topics: [
        { id: 't1', name: 'API Design Principles', status: 'not-started' },
        { id: 't2', name: 'CRUD Operations', status: 'not-started' },
        { id: 't3', name: 'Authentication and JWT', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Session and State Management', topics: [
        { id: 't1', name: 'Cookies and Sessions', status: 'not-started' },
        { id: 't2', name: 'State in SPA', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Web Security and Deployment', topics: [
        { id: 't1', name: 'SQL Injection and XSS', status: 'not-started' },
        { id: 't2', name: 'Web Hosting and CI/CD', status: 'not-started' },
      ]},
    ],
  },
  // Semester 6
  {
    id: 'sub-ai-601',
    name: 'AI Fundamentals',
    code: 'BCA-601',
    semester: 6,
    credits: 4,
    status: 'upcoming',
    description: 'Introduction to artificial intelligence, search algorithms, knowledge representation, and machine learning basics.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Introduction to AI', topics: [
        { id: 't1', name: 'AI History and Applications', status: 'not-started' },
        { id: 't2', name: 'Intelligent Agents', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Search Algorithms', topics: [
        { id: 't1', name: 'Uninformed Search', status: 'not-started' },
        { id: 't2', name: 'Heuristic Search', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Machine Learning Basics', topics: [
        { id: 't1', name: 'Supervised Learning', status: 'not-started' },
        { id: 't2', name: 'Unsupervised Learning', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-cc-602',
    name: 'Cloud Computing',
    code: 'BCA-602',
    semester: 6,
    credits: 4,
    status: 'upcoming',
    description: 'Cloud service models, virtualization, AWS/Azure fundamentals, containerization, and cloud deployment.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'Cloud Fundamentals', topics: [
        { id: 't1', name: 'Service Models (IaaS, PaaS, SaaS)', status: 'not-started' },
        { id: 't2', name: 'Deployment Models', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Virtualization and Containers', topics: [
        { id: 't1', name: 'Virtual Machines', status: 'not-started' },
        { id: 't2', name: 'Docker Containers', status: 'not-started' },
        { id: 't3', name: 'Kubernetes Basics', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Cloud Platforms', topics: [
        { id: 't1', name: 'AWS Services', status: 'not-started' },
        { id: 't2', name: 'Azure Services', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Cloud Deployment and Security', topics: [
        { id: 't1', name: 'CI/CD Pipelines', status: 'not-started' },
        { id: 't2', name: 'Cloud Security', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-mad-603',
    name: 'Mobile App Development',
    code: 'BCA-603',
    semester: 6,
    credits: 3,
    status: 'upcoming',
    description: 'Android and iOS app development, mobile UI design, cross-platform frameworks, and app deployment.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Mobile Development Overview', topics: [
        { id: 't1', name: 'Mobile Platforms', status: 'not-started' },
        { id: 't2', name: 'App Lifecycle', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Android Development', topics: [
        { id: 't1', name: 'Android Architecture', status: 'not-started' },
        { id: 't2', name: 'UI Components', status: 'not-started' },
        { id: 't3', name: 'Intents and Activities', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Cross-Platform Development', topics: [
        { id: 't1', name: 'React Native', status: 'not-started' },
        { id: 't2', name: 'Flutter', status: 'not-started' },
      ]},
      { id: 'u4', name: 'App Deployment', topics: [
        { id: 't1', name: 'Testing and Debugging', status: 'not-started' },
        { id: 't2', name: 'App Store Publishing', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-cs-604',
    name: 'Cyber Security',
    code: 'BCA-604',
    semester: 6,
    credits: 3,
    status: 'upcoming',
    description: 'Information security principles, cryptography, network security, ethical hacking, and security policies.',
    color: 'warning',
    units: [
      { id: 'u1', name: 'Security Fundamentals', topics: [
        { id: 't1', name: 'CIA Triad', status: 'not-started' },
        { id: 't2', name: 'Threats and Vulnerabilities', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Cryptography', topics: [
        { id: 't1', name: 'Symmetric Encryption', status: 'not-started' },
        { id: 't2', name: 'Asymmetric Encryption', status: 'not-started' },
        { id: 't3', name: 'Hash Functions and Digital Signatures', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Network Security', topics: [
        { id: 't1', name: 'Firewalls and IDS', status: 'not-started' },
        { id: 't2', name: 'VPN and SSL/TLS', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Ethical Hacking', topics: [
        { id: 't1', name: 'Penetration Testing', status: 'not-started' },
        { id: 't2', name: 'OWASP Top 10', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-ml-605',
    name: 'Machine Learning',
    code: 'BCA-605',
    semester: 6,
    credits: 4,
    status: 'upcoming',
    description: 'Supervised and unsupervised learning, regression, classification, neural networks, and model evaluation.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'ML Fundamentals', topics: [
        { id: 't1', name: 'Types of Learning', status: 'not-started' },
        { id: 't2', name: 'Training and Testing', status: 'not-started' },
        { id: 't3', name: 'Overfitting and Regularization', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Supervised Learning', topics: [
        { id: 't1', name: 'Linear Regression', status: 'not-started' },
        { id: 't2', name: 'Logistic Regression', status: 'not-started' },
        { id: 't3', name: 'Decision Trees', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Unsupervised Learning', topics: [
        { id: 't1', name: 'K-Means Clustering', status: 'not-started' },
        { id: 't2', name: 'Hierarchical Clustering', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Neural Networks', topics: [
        { id: 't1', name: 'Perceptron and Activation', status: 'not-started' },
        { id: 't2', name: 'Backpropagation', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-cd-606',
    name: 'Compiler Design',
    code: 'BCA-606',
    semester: 6,
    credits: 4,
    status: 'upcoming',
    description: 'Lexical analysis, parsing, syntax-directed translation, code generation, and optimization techniques.',
    color: 'brand',
    units: [
      { id: 'u1', name: 'Compiler Overview', topics: [
        { id: 't1', name: 'Phases of a Compiler', status: 'not-started' },
        { id: 't2', name: 'Symbol Table', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Lexical Analysis', topics: [
        { id: 't1', name: 'Tokens and Lexemes', status: 'not-started' },
        { id: 't2', name: 'Finite Automata', status: 'not-started' },
        { id: 't3', name: 'Regular Expressions', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Parsing', topics: [
        { id: 't1', name: 'Top-Down Parsing', status: 'not-started' },
        { id: 't2', name: 'Bottom-Up Parsing', status: 'not-started' },
        { id: 't3', name: 'LR Parsers', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Code Generation and Optimization', topics: [
        { id: 't1', name: 'Intermediate Code', status: 'not-started' },
        { id: 't2', name: 'Code Optimization', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-iot-607',
    name: 'Internet of Things',
    code: 'BCA-607',
    semester: 6,
    credits: 3,
    status: 'upcoming',
    description: 'IoT architecture, sensors and actuators, communication protocols, cloud integration, and IoT applications.',
    color: 'accent',
    units: [
      { id: 'u1', name: 'IoT Fundamentals', topics: [
        { id: 't1', name: 'IoT Architecture', status: 'not-started' },
        { id: 't2', name: 'Components of IoT', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Sensors and Actuators', topics: [
        { id: 't1', name: 'Types of Sensors', status: 'not-started' },
        { id: 't2', name: 'Actuators', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Communication Protocols', topics: [
        { id: 't1', name: 'MQTT and CoAP', status: 'not-started' },
        { id: 't2', name: 'Wi-Fi and Bluetooth', status: 'not-started' },
        { id: 't3', name: 'ZigBee and LoRaWAN', status: 'not-started' },
      ]},
      { id: 'u4', name: 'IoT Applications', topics: [
        { id: 't1', name: 'Smart Home and City', status: 'not-started' },
        { id: 't2', name: 'Industrial IoT', status: 'not-started' },
        { id: 't3', name: 'IoT Security', status: 'not-started' },
      ]},
    ],
  },
  {
    id: 'sub-bc-608',
    name: 'Blockchain Technology',
    code: 'BCA-608',
    semester: 6,
    credits: 3,
    status: 'upcoming',
    description: 'Blockchain fundamentals, cryptography, consensus algorithms, smart contracts, and decentralized applications.',
    color: 'warning',
    units: [
      { id: 'u1', name: 'Blockchain Fundamentals', topics: [
        { id: 't1', name: 'Distributed Ledger', status: 'not-started' },
        { id: 't2', name: 'Blocks and Chains', status: 'not-started' },
        { id: 't3', name: 'Hashing in Blockchain', status: 'not-started' },
      ]},
      { id: 'u2', name: 'Consensus Algorithms', topics: [
        { id: 't1', name: 'Proof of Work', status: 'not-started' },
        { id: 't2', name: 'Proof of Stake', status: 'not-started' },
      ]},
      { id: 'u3', name: 'Smart Contracts', topics: [
        { id: 't1', name: 'Ethereum and Solidity', status: 'not-started' },
        { id: 't2', name: 'Decentralized Apps', status: 'not-started' },
      ]},
      { id: 'u4', name: 'Blockchain Applications', topics: [
        { id: 't1', name: 'Cryptocurrency', status: 'not-started' },
        { id: 't2', name: 'Supply Chain and Identity', status: 'not-started' },
      ]},
    ],
  },
];

export const assessmentMarks: AssessmentMark[] = [
  { id: 'm1', subjectId: 'sub-java-501', type: 'internal', title: 'Internal Assessment 1', scored: 18, max: 20, date: '2025-09-15' },
  { id: 'm2', subjectId: 'sub-java-501', type: 'assignment', title: 'Assignment 1 – Inheritance', scored: 9, max: 10, date: '2025-09-20' },
  { id: 'm3', subjectId: 'sub-python-502', type: 'internal', title: 'Internal Assessment 1', scored: 16, max: 20, date: '2025-09-18' },
  { id: 'm4', subjectId: 'sub-web-503', type: 'practical', title: 'Practical – CSS Layouts', scored: 14, max: 20, date: '2025-09-22' },
  { id: 'm5', subjectId: 'sub-se-504', type: 'internal', title: 'Internal Assessment 1', scored: 19, max: 20, date: '2025-09-25' },
  { id: 'm6', subjectId: 'sub-da-505', type: 'assignment', title: 'Assignment 1 – Data Types', scored: 8, max: 10, date: '2025-09-28' },
  { id: 'm7', subjectId: 'sub-c-101', type: 'theory', title: 'Semester 1 Final', scored: 82, max: 100, date: '2024-12-10' },
  { id: 'm8', subjectId: 'sub-ds-201', type: 'theory', title: 'Semester 2 Final', scored: 75, max: 100, date: '2025-05-15' },
  { id: 'm9', subjectId: 'sub-oop-301', type: 'theory', title: 'Semester 3 Final', scored: 78, max: 100, date: '2025-08-10' },
  { id: 'm10', subjectId: 'sub-dbms-302', type: 'theory', title: 'Semester 3 Final', scored: 71, max: 100, date: '2025-08-12' },
];

export const assignments: Assignment[] = [
  {
    id: 'a1',
    title: 'Java Inheritance Program',
    subjectId: 'sub-java-501',
    description: 'Write a Java program demonstrating single, multilevel, and hierarchical inheritance with method overriding.',
    deadline: '2025-10-20',
    priority: 'high',
    status: 'in-progress',
    maxMarks: 10,
    notes: 'Use a class hierarchy: Vehicle → Car → SportsCar. Include overridden methods.',
  },
  {
    id: 'a2',
    title: 'Python Data Processing Script',
    subjectId: 'sub-python-502',
    description: 'Create a Python script that reads a CSV file, cleans the data, and generates summary statistics using Pandas.',
    deadline: '2025-10-25',
    priority: 'medium',
    status: 'not-started',
    maxMarks: 10,
    notes: '',
  },
  {
    id: 'a3',
    title: 'Responsive Landing Page',
    subjectId: 'sub-web-503',
    description: 'Build a fully responsive landing page using HTML5, CSS3 Flexbox/Grid, and basic JavaScript interactivity.',
    deadline: '2025-10-18',
    priority: 'high',
    status: 'in-progress',
    maxMarks: 20,
    notes: 'Include a navigation bar, hero section, features grid, and footer.',
  },
  {
    id: 'a4',
    title: 'SRS Document for Library System',
    subjectId: 'sub-se-504',
    description: 'Prepare a complete Software Requirements Specification document for an online library management system.',
    deadline: '2025-10-30',
    priority: 'medium',
    status: 'not-started',
    maxMarks: 15,
    notes: '',
  },
  {
    id: 'a5',
    title: 'Data Visualization Report',
    subjectId: 'sub-da-505',
    description: 'Analyze a dataset and create visualizations (bar, pie, scatter) with a written analysis report.',
    deadline: '2025-10-22',
    priority: 'medium',
    status: 'not-started',
    maxMarks: 15,
    notes: '',
  },
  {
    id: 'a6',
    title: 'C Programming Lab Record',
    subjectId: 'sub-c-101',
    description: 'Submit the complete lab record with all C programming experiments.',
    deadline: '2024-12-05',
    priority: 'low',
    status: 'completed',
    maxMarks: 20,
    notes: 'All 15 experiments completed and verified.',
  },
  {
    id: 'a7',
    title: 'DBMS ER Diagram Project',
    subjectId: 'sub-dbms-302',
    description: 'Design an ER diagram for a university database and write SQL queries for it.',
    deadline: '2025-08-05',
    priority: 'high',
    status: 'completed',
    maxMarks: 20,
    notes: 'Submitted on time. Received 18/20.',
  },
];

export const examSchedule: ExamSchedule[] = [
  { id: 'e1', title: 'Java Internal II', subjectId: 'sub-java-501', date: '2025-10-28', time: '10:00 AM', type: 'internal' },
  { id: 'e2', title: 'Python Practical', subjectId: 'sub-python-502', date: '2025-11-02', time: '2:00 PM', type: 'practical' },
  { id: 'e3', title: 'Web Dev Lab Evaluation', subjectId: 'sub-web-503', date: '2025-11-05', time: '9:00 AM', type: 'practical' },
  { id: 'e4', title: 'SE Internal II', subjectId: 'sub-se-504', date: '2025-11-08', time: '11:00 AM', type: 'internal' },
  { id: 'e5', title: 'Data Analytics Quiz', subjectId: 'sub-da-505', date: '2025-11-10', time: '3:00 PM', type: 'internal' },
  { id: 'e6', title: 'Semester 5 Final – Java', subjectId: 'sub-java-501', date: '2025-12-05', time: '10:00 AM', type: 'theory' },
  { id: 'e7', title: 'Semester 5 Final – Web Dev', subjectId: 'sub-web-503', date: '2025-12-08', time: '10:00 AM', type: 'theory' },
];

export const quizAttempts: QuizAttempt[] = [
  { id: 'q1', subjectId: 'sub-java-501', date: '2025-10-10', score: 8, total: 10, difficulty: 'medium', topic: 'Inheritance' },
  { id: 'q2', subjectId: 'sub-java-501', date: '2025-10-08', score: 6, total: 10, difficulty: 'hard', topic: 'OOP Concepts' },
  { id: 'q3', subjectId: 'sub-python-502', date: '2025-10-12', score: 9, total: 10, difficulty: 'easy', topic: 'Python Basics' },
  { id: 'q4', subjectId: 'sub-web-503', date: '2025-10-14', score: 7, total: 10, difficulty: 'medium', topic: 'HTML5 & CSS3' },
  { id: 'q5', subjectId: 'sub-se-504', date: '2025-10-11', score: 5, total: 10, difficulty: 'hard', topic: 'Process Models' },
  { id: 'q6', subjectId: 'sub-ds-201', date: '2025-05-01', score: 9, total: 10, difficulty: 'medium', topic: 'Sorting Algorithms' },
  { id: 'q7', subjectId: 'sub-dbms-302', date: '2025-07-15', score: 8, total: 10, difficulty: 'medium', topic: 'SQL Joins' },
];

export const evaluationReports: EvaluationReport[] = [
  { id: 'er1', subjectId: 'sub-ds-201', examName: 'Data Structures Mock Test', date: '2025-05-01', scored: 42, total: 50, status: 'reviewed' },
  { id: 'er2', subjectId: 'sub-dbms-302', examName: 'DBMS Practice Paper', date: '2025-07-10', scored: 38, total: 50, status: 'completed' },
  { id: 'er3', subjectId: 'sub-oop-301', examName: 'C++ Mock Exam', date: '2025-08-01', scored: 35, total: 50, status: 'reviewed' },
];

export const studyNotes: StudyNote[] = [
  { id: 'n1', title: 'Java Inheritance Notes', subjectId: 'sub-java-501', type: 'personal', lastModified: '2025-10-12' },
  { id: 'n2', title: 'Python Cheat Sheet', subjectId: 'sub-python-502', type: 'personal', lastModified: '2025-10-10' },
  { id: 'n3', title: 'CSS Flexbox Guide', subjectId: 'sub-web-503', type: 'uploaded', lastModified: '2025-10-08' },
  { id: 'n4', title: 'SQL Quick Reference', subjectId: 'sub-dbms-302', type: 'uploaded', lastModified: '2025-07-20' },
];
