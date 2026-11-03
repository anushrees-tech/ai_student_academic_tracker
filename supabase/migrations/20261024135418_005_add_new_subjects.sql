/*
# Add New Subjects to Curriculum

## Overview
Adds 7 new subjects to the BCA curriculum across semesters 1-6:
- Discrete Mathematics (Sem 1)
- Computer Organization & Architecture (Sem 2)
- Web Programming (Sem 5)
- Cloud Computing (Sem 6)
- Mobile App Development (Sem 6)
- Cyber Security (Sem 6)
- Machine Learning (Sem 6)

## Changes
1. Recreates `seed_default_curriculum` with the 7 new subjects added to the INSERT list
   so that new users signing up get all subjects.
2. Inserts the 7 new subjects for all EXISTING users who already have a curriculum
   (matching by user_id from the subjects table), only if they don't already have
   a subject with the same course code — prevents duplicates on re-runs.

## Security
- No new tables or policy changes.
- `seed_default_curriculum` retains SECURITY DEFINER and EXECUTE grant to authenticated.
- The existing-user insert uses a NOT EXISTS guard keyed on (user_id, code) to be
  safely idempotent.
*/

-- ============================================
-- 1. Recreate seed_default_curriculum with new subjects
-- ============================================
CREATE OR REPLACE FUNCTION seed_default_curriculum(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO subjects (user_id, name, code, semester, credits, status, description, color, units)
  VALUES
    (p_user_id, 'Programming in C', 'BCA-101', 1, 4, 'completed',
     'Fundamentals of C programming, data types, control structures, functions, arrays, pointers, and file handling.',
     'brand',
     '[{"id":"u1","name":"Introduction to C","topics":[{"id":"t1","name":"History and Features of C","status":"revised"},{"id":"t2","name":"Structure of a C Program","status":"revised"},{"id":"t3","name":"Compilation Process","status":"revised"}]},{"id":"u2","name":"Data Types and Operators","topics":[{"id":"t1","name":"Variables and Constants","status":"revised"},{"id":"t2","name":"Operators and Expressions","status":"revised"}]},{"id":"u3","name":"Control Structures","topics":[{"id":"t1","name":"if-else Statements","status":"revised"},{"id":"t2","name":"Loops","status":"revised"},{"id":"t3","name":"switch-case","status":"revised"}]},{"id":"u4","name":"Functions and Arrays","topics":[{"id":"t1","name":"User-defined Functions","status":"revised"},{"id":"t2","name":"Recursion","status":"revised"},{"id":"t3","name":"One-dimensional Arrays","status":"revised"},{"id":"t4","name":"Multi-dimensional Arrays","status":"revised"}]},{"id":"u5","name":"Pointers and File Handling","topics":[{"id":"t1","name":"Pointer Basics","status":"revised"},{"id":"t2","name":"Pointer Arithmetic","status":"revised"},{"id":"t3","name":"File I/O Operations","status":"revised"}]}]'::jsonb),

    (p_user_id, 'Discrete Mathematics', 'BCA-102', 1, 3, 'completed',
     'Set theory, logic, relations, functions, combinatorics, graph theory, and mathematical proofs for computer science.',
     'accent',
     '[{"id":"u1","name":"Set Theory and Logic","topics":[{"id":"t1","name":"Sets and Operations","status":"revised"},{"id":"t2","name":"Propositional Logic","status":"revised"},{"id":"t3","name":"Predicate Logic","status":"revised"}]},{"id":"u2","name":"Relations and Functions","topics":[{"id":"t1","name":"Properties of Relations","status":"revised"},{"id":"t2","name":"Equivalence Relations","status":"revised"},{"id":"t3","name":"Functions and Composition","status":"revised"}]},{"id":"u3","name":"Combinatorics","topics":[{"id":"t1","name":"Permutations and Combinations","status":"revised"},{"id":"t2","name":"Pigeonhole Principle","status":"revised"}]},{"id":"u4","name":"Graph Theory","topics":[{"id":"t1","name":"Graphs and Trees","status":"revised"},{"id":"t2","name":"Euler and Hamiltonian Paths","status":"revised"}]}]'::jsonb),

    (p_user_id, 'Data Structures', 'BCA-201', 2, 4, 'completed',
     'Linear and non-linear data structures, algorithms, sorting, searching, and complexity analysis.',
     'accent',
     '[{"id":"u1","name":"Introduction to Data Structures","topics":[{"id":"t1","name":"Classification of Data Structures","status":"revised"},{"id":"t2","name":"Algorithm Complexity","status":"revised"},{"id":"t3","name":"Big-O Notation","status":"revised"}]},{"id":"u2","name":"Arrays and Linked Lists","topics":[{"id":"t1","name":"Singly Linked Lists","status":"revised"},{"id":"t2","name":"Doubly Linked Lists","status":"revised"},{"id":"t3","name":"Circular Linked Lists","status":"revised"}]},{"id":"u3","name":"Stacks and Queues","topics":[{"id":"t1","name":"Stack Operations","status":"revised"},{"id":"t2","name":"Queue Operations","status":"revised"},{"id":"t3","name":"Applications of Stacks","status":"revised"}]},{"id":"u4","name":"Trees and Graphs","topics":[{"id":"t1","name":"Binary Trees","status":"revised"},{"id":"t2","name":"BST","status":"revised"},{"id":"t3","name":"Graph Traversal","status":"revised"}]},{"id":"u5","name":"Sorting and Searching","topics":[{"id":"t1","name":"Bubble, Selection, Insertion Sort","status":"revised"},{"id":"t2","name":"Quick and Merge Sort","status":"revised"},{"id":"t3","name":"Linear and Binary Search","status":"revised"}]}]'::jsonb),

    (p_user_id, 'Computer Organization & Architecture', 'BCA-202', 2, 4, 'completed',
     'Digital logic, computer arithmetic, CPU architecture, memory hierarchy, and input/output systems.',
     'brand',
     '[{"id":"u1","name":"Digital Logic","topics":[{"id":"t1","name":"Boolean Algebra","status":"revised"},{"id":"t2","name":"Logic Gates","status":"revised"},{"id":"t3","name":"Karnaugh Maps","status":"revised"}]},{"id":"u2","name":"Computer Arithmetic","topics":[{"id":"t1","name":"Number Systems","status":"revised"},{"id":"t2","name":"Arithmetic Operations","status":"revised"}]},{"id":"u3","name":"CPU Architecture","topics":[{"id":"t1","name":"Instruction Cycle","status":"revised"},{"id":"t2","name":"Pipelining","status":"revised"},{"id":"t3","name":"RISC vs CISC","status":"revised"}]},{"id":"u4","name":"Memory and I/O","topics":[{"id":"t1","name":"Memory Hierarchy","status":"revised"},{"id":"t2","name":"Cache Memory","status":"revised"},{"id":"t3","name":"I/O Techniques","status":"revised"}]}]'::jsonb),

    (p_user_id, 'OOP with C++', 'BCA-301', 3, 4, 'completed',
     'Object-oriented programming concepts using C++: classes, inheritance, polymorphism, templates, and STL.',
     'brand',
     '[{"id":"u1","name":"OOP Concepts","topics":[{"id":"t1","name":"Principles of OOP","status":"revised"},{"id":"t2","name":"Classes and Objects","status":"revised"},{"id":"t3","name":"Constructors and Destructors","status":"revised"}]},{"id":"u2","name":"Inheritance","topics":[{"id":"t1","name":"Single and Multiple Inheritance","status":"revised"},{"id":"t2","name":"Virtual Functions","status":"revised"},{"id":"t3","name":"Abstract Classes","status":"revised"}]},{"id":"u3","name":"Polymorphism and Templates","topics":[{"id":"t1","name":"Function Overloading","status":"revised"},{"id":"t2","name":"Operator Overloading","status":"revised"},{"id":"t3","name":"Templates","status":"revised"}]},{"id":"u4","name":"Exception Handling and STL","topics":[{"id":"t1","name":"Exception Handling","status":"revised"},{"id":"t2","name":"STL Containers","status":"revised"},{"id":"t3","name":"Iterators and Algorithms","status":"revised"}]}]'::jsonb),

    (p_user_id, 'Database Management Systems', 'BCA-302', 3, 4, 'completed',
     'Database concepts, ER modeling, normalization, SQL, transactions, and database design.',
     'accent',
     '[{"id":"u1","name":"Database Fundamentals","topics":[{"id":"t1","name":"DBMS Architecture","status":"revised"},{"id":"t2","name":"Data Models","status":"revised"}]},{"id":"u2","name":"ER Model and Normalization","topics":[{"id":"t1","name":"Entity-Relationship Model","status":"revised"},{"id":"t2","name":"Normal Forms (1NF to BCNF)","status":"revised"}]},{"id":"u3","name":"SQL","topics":[{"id":"t1","name":"DDL and DML Commands","status":"revised"},{"id":"t2","name":"Joins and Subqueries","status":"revised"},{"id":"t3","name":"Views and Indexes","status":"revised"}]},{"id":"u4","name":"Transactions and Concurrency","topics":[{"id":"t1","name":"ACID Properties","status":"revised"},{"id":"t2","name":"Concurrency Control","status":"revised"},{"id":"t3","name":"Locking Protocols","status":"revised"}]}]'::jsonb),

    (p_user_id, 'Operating Systems', 'BCA-401', 4, 4, 'completed',
     'Operating system concepts: process management, memory management, file systems, and scheduling.',
     'brand',
     '[{"id":"u1","name":"OS Fundamentals","topics":[{"id":"t1","name":"OS Structure and Services","status":"revised"},{"id":"t2","name":"System Calls","status":"revised"}]},{"id":"u2","name":"Process Management","topics":[{"id":"t1","name":"Process Scheduling","status":"revised"},{"id":"t2","name":"Inter-process Communication","status":"revised"},{"id":"t3","name":"Deadlocks","status":"revised"}]},{"id":"u3","name":"Memory Management","topics":[{"id":"t1","name":"Paging and Segmentation","status":"revised"},{"id":"t2","name":"Virtual Memory","status":"revised"}]},{"id":"u4","name":"File Systems","topics":[{"id":"t1","name":"File Organization","status":"revised"},{"id":"t2","name":"Disk Scheduling","status":"revised"}]}]'::jsonb),

    (p_user_id, 'Computer Networks', 'BCA-402', 4, 4, 'completed',
     'Network fundamentals, OSI/TCP-IP models, protocols, routing, and network security basics.',
     'accent',
     '[{"id":"u1","name":"Network Fundamentals","topics":[{"id":"t1","name":"Types of Networks","status":"revised"},{"id":"t2","name":"Topologies","status":"revised"}]},{"id":"u2","name":"OSI and TCP/IP Models","topics":[{"id":"t1","name":"OSI Layers","status":"revised"},{"id":"t2","name":"TCP/IP Protocol Suite","status":"revised"}]},{"id":"u3","name":"Routing and Switching","topics":[{"id":"t1","name":"IP Addressing","status":"revised"},{"id":"t2","name":"Routing Algorithms","status":"revised"}]},{"id":"u4","name":"Application Protocols","topics":[{"id":"t1","name":"HTTP, FTP, SMTP","status":"revised"},{"id":"t2","name":"DNS and DHCP","status":"revised"}]}]'::jsonb),

    (p_user_id, 'Java Programming', 'BCA-501', 5, 4, 'active',
     'Java programming fundamentals, OOP in Java, collections, multithreading, GUI, and JDBC.',
     'brand',
     '[{"id":"u1","name":"Java Fundamentals","topics":[{"id":"t1","name":"JVM and Bytecode","status":"revised"},{"id":"t2","name":"Data Types and Operators","status":"revised"},{"id":"t3","name":"Control Flow","status":"revised"}]},{"id":"u2","name":"OOP in Java","topics":[{"id":"t1","name":"Classes and Objects","status":"revised"},{"id":"t2","name":"Inheritance","status":"learning"},{"id":"t3","name":"Interfaces and Packages","status":"learning"}]},{"id":"u3","name":"Exception Handling and I/O","topics":[{"id":"t1","name":"try-catch-finally","status":"learning"},{"id":"t2","name":"File I/O Streams","status":"not-started"},{"id":"t3","name":"Serialization","status":"not-started"}]},{"id":"u4","name":"Collections and Generics","topics":[{"id":"t1","name":"Collection Framework","status":"not-started"},{"id":"t2","name":"List, Set, Map","status":"not-started"},{"id":"t3","name":"Generics","status":"not-started"}]},{"id":"u5","name":"Multithreading and JDBC","topics":[{"id":"t1","name":"Thread Lifecycle","status":"not-started"},{"id":"t2","name":"Synchronization","status":"not-started"},{"id":"t3","name":"JDBC Database Connectivity","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Python Programming', 'BCA-502', 5, 3, 'active',
     'Python fundamentals, data structures, functions, modules, file handling, and introductory data processing.',
     'accent',
     '[{"id":"u1","name":"Python Basics","topics":[{"id":"t1","name":"Variables and Data Types","status":"revised"},{"id":"t2","name":"Operators","status":"revised"},{"id":"t3","name":"Strings and Lists","status":"revised"}]},{"id":"u2","name":"Control Flow and Functions","topics":[{"id":"t1","name":"Conditionals and Loops","status":"revised"},{"id":"t2","name":"Functions and Lambda","status":"learning"},{"id":"t3","name":"Recursion","status":"not-started"}]},{"id":"u3","name":"Data Structures","topics":[{"id":"t1","name":"Tuples and Dictionaries","status":"not-started"},{"id":"t2","name":"Sets","status":"not-started"}]},{"id":"u4","name":"Modules and File Handling","topics":[{"id":"t1","name":"Modules and Packages","status":"not-started"},{"id":"t2","name":"File Reading and Writing","status":"not-started"},{"id":"t3","name":"Exception Handling","status":"not-started"}]},{"id":"u5","name":"Data Processing Basics","topics":[{"id":"t1","name":"NumPy Fundamentals","status":"not-started"},{"id":"t2","name":"Pandas Introduction","status":"not-started"},{"id":"t3","name":"Data Visualization","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Web Development', 'BCA-503', 5, 4, 'active',
     'HTML5, CSS3, JavaScript, responsive design, front-end frameworks, and an introduction to back-end development.',
     'warning',
     '[{"id":"u1","name":"HTML5 and CSS3","topics":[{"id":"t1","name":"HTML5 Semantic Tags","status":"revised"},{"id":"t2","name":"CSS3 Selectors and Properties","status":"revised"},{"id":"t3","name":"Flexbox and Grid","status":"learning"}]},{"id":"u2","name":"JavaScript","topics":[{"id":"t1","name":"Variables and Functions","status":"learning"},{"id":"t2","name":"DOM Manipulation","status":"not-started"},{"id":"t3","name":"Events","status":"not-started"}]},{"id":"u3","name":"Front-end Frameworks","topics":[{"id":"t1","name":"Introduction to React","status":"not-started"},{"id":"t2","name":"Components and Props","status":"not-started"},{"id":"t3","name":"State Management","status":"not-started"}]},{"id":"u4","name":"Back-end Basics","topics":[{"id":"t1","name":"HTTP and REST","status":"not-started"},{"id":"t2","name":"Node.js and Express","status":"not-started"},{"id":"t3","name":"Database Integration","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Software Engineering', 'BCA-504', 5, 3, 'active',
     'Software development life cycle, requirement analysis, design, testing, and project management.',
     'brand',
     '[{"id":"u1","name":"Software Process Models","topics":[{"id":"t1","name":"Waterfall Model","status":"revised"},{"id":"t2","name":"Agile and Scrum","status":"learning"},{"id":"t3","name":"Spiral Model","status":"not-started"}]},{"id":"u2","name":"Requirement Analysis","topics":[{"id":"t1","name":"Functional and Non-functional Requirements","status":"not-started"},{"id":"t2","name":"SRS Document","status":"not-started"}]},{"id":"u3","name":"Software Design","topics":[{"id":"t1","name":"Design Principles","status":"not-started"},{"id":"t2","name":"UML Diagrams","status":"not-started"}]},{"id":"u4","name":"Testing and Maintenance","topics":[{"id":"t1","name":"Testing Strategies","status":"not-started"},{"id":"t2","name":"Unit and Integration Testing","status":"not-started"},{"id":"t3","name":"Software Maintenance","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Data Analytics Fundamentals', 'BCA-505', 5, 3, 'active',
     'Data collection, cleaning, analysis, visualization, and an introduction to statistical methods.',
     'accent',
     '[{"id":"u1","name":"Introduction to Data Analytics","topics":[{"id":"t1","name":"Types of Data","status":"learning"},{"id":"t2","name":"Data Analytics Lifecycle","status":"not-started"}]},{"id":"u2","name":"Data Collection and Cleaning","topics":[{"id":"t1","name":"Data Sources","status":"not-started"},{"id":"t2","name":"Data Cleaning Techniques","status":"not-started"}]},{"id":"u3","name":"Statistical Analysis","topics":[{"id":"t1","name":"Descriptive Statistics","status":"not-started"},{"id":"t2","name":"Inferential Statistics","status":"not-started"}]},{"id":"u4","name":"Data Visualization","topics":[{"id":"t1","name":"Chart Types","status":"not-started"},{"id":"t2","name":"Visualization Tools","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Web Programming', 'BCA-506', 5, 4, 'active',
     'Server-side web development with PHP, Node.js, REST APIs, session management, and web application architecture.',
     'accent',
     '[{"id":"u1","name":"Server-Side Programming","topics":[{"id":"t1","name":"PHP Fundamentals","status":"learning"},{"id":"t2","name":"Node.js and Express","status":"not-started"},{"id":"t3","name":"Form Handling","status":"not-started"}]},{"id":"u2","name":"REST APIs","topics":[{"id":"t1","name":"API Design Principles","status":"not-started"},{"id":"t2","name":"CRUD Operations","status":"not-started"},{"id":"t3","name":"Authentication and JWT","status":"not-started"}]},{"id":"u3","name":"Session and State Management","topics":[{"id":"t1","name":"Cookies and Sessions","status":"not-started"},{"id":"t2","name":"State in SPA","status":"not-started"}]},{"id":"u4","name":"Web Security and Deployment","topics":[{"id":"t1","name":"SQL Injection and XSS","status":"not-started"},{"id":"t2","name":"Web Hosting and CI/CD","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'AI Fundamentals', 'BCA-601', 6, 4, 'upcoming',
     'Introduction to artificial intelligence, search algorithms, knowledge representation, and machine learning basics.',
     'brand',
     '[{"id":"u1","name":"Introduction to AI","topics":[{"id":"t1","name":"AI History and Applications","status":"not-started"},{"id":"t2","name":"Intelligent Agents","status":"not-started"}]},{"id":"u2","name":"Search Algorithms","topics":[{"id":"t1","name":"Uninformed Search","status":"not-started"},{"id":"t2","name":"Heuristic Search","status":"not-started"}]},{"id":"u3","name":"Machine Learning Basics","topics":[{"id":"t1","name":"Supervised Learning","status":"not-started"},{"id":"t2","name":"Unsupervised Learning","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Cloud Computing', 'BCA-602', 6, 4, 'upcoming',
     'Cloud service models, virtualization, AWS/Azure fundamentals, containerization, and cloud deployment.',
     'accent',
     '[{"id":"u1","name":"Cloud Fundamentals","topics":[{"id":"t1","name":"Service Models (IaaS, PaaS, SaaS)","status":"not-started"},{"id":"t2","name":"Deployment Models","status":"not-started"}]},{"id":"u2","name":"Virtualization and Containers","topics":[{"id":"t1","name":"Virtual Machines","status":"not-started"},{"id":"t2","name":"Docker Containers","status":"not-started"},{"id":"t3","name":"Kubernetes Basics","status":"not-started"}]},{"id":"u3","name":"Cloud Platforms","topics":[{"id":"t1","name":"AWS Services","status":"not-started"},{"id":"t2","name":"Azure Services","status":"not-started"}]},{"id":"u4","name":"Cloud Deployment and Security","topics":[{"id":"t1","name":"CI/CD Pipelines","status":"not-started"},{"id":"t2","name":"Cloud Security","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Mobile App Development', 'BCA-603', 6, 3, 'upcoming',
     'Android and iOS app development, mobile UI design, cross-platform frameworks, and app deployment.',
     'brand',
     '[{"id":"u1","name":"Mobile Development Overview","topics":[{"id":"t1","name":"Mobile Platforms","status":"not-started"},{"id":"t2","name":"App Lifecycle","status":"not-started"}]},{"id":"u2","name":"Android Development","topics":[{"id":"t1","name":"Android Architecture","status":"not-started"},{"id":"t2","name":"UI Components","status":"not-started"},{"id":"t3","name":"Intents and Activities","status":"not-started"}]},{"id":"u3","name":"Cross-Platform Development","topics":[{"id":"t1","name":"React Native","status":"not-started"},{"id":"t2","name":"Flutter","status":"not-started"}]},{"id":"u4","name":"App Deployment","topics":[{"id":"t1","name":"Testing and Debugging","status":"not-started"},{"id":"t2","name":"App Store Publishing","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Cyber Security', 'BCA-604', 6, 3, 'upcoming',
     'Information security principles, cryptography, network security, ethical hacking, and security policies.',
     'warning',
     '[{"id":"u1","name":"Security Fundamentals","topics":[{"id":"t1","name":"CIA Triad","status":"not-started"},{"id":"t2","name":"Threats and Vulnerabilities","status":"not-started"}]},{"id":"u2","name":"Cryptography","topics":[{"id":"t1","name":"Symmetric Encryption","status":"not-started"},{"id":"t2","name":"Asymmetric Encryption","status":"not-started"},{"id":"t3","name":"Hash Functions and Digital Signatures","status":"not-started"}]},{"id":"u3","name":"Network Security","topics":[{"id":"t1","name":"Firewalls and IDS","status":"not-started"},{"id":"t2","name":"VPN and SSL/TLS","status":"not-started"}]},{"id":"u4","name":"Ethical Hacking","topics":[{"id":"t1","name":"Penetration Testing","status":"not-started"},{"id":"t2","name":"OWASP Top 10","status":"not-started"}]}]'::jsonb),

    (p_user_id, 'Machine Learning', 'BCA-605', 6, 4, 'upcoming',
     'Supervised and unsupervised learning, regression, classification, neural networks, and model evaluation.',
     'accent',
     '[{"id":"u1","name":"ML Fundamentals","topics":[{"id":"t1","name":"Types of Learning","status":"not-started"},{"id":"t2","name":"Training and Testing","status":"not-started"},{"id":"t3","name":"Overfitting and Regularization","status":"not-started"}]},{"id":"u2","name":"Supervised Learning","topics":[{"id":"t1","name":"Linear Regression","status":"not-started"},{"id":"t2","name":"Logistic Regression","status":"not-started"},{"id":"t3","name":"Decision Trees","status":"not-started"}]},{"id":"u3","name":"Unsupervised Learning","topics":[{"id":"t1","name":"K-Means Clustering","status":"not-started"},{"id":"t2","name":"Hierarchical Clustering","status":"not-started"}]},{"id":"u4","name":"Neural Networks","topics":[{"id":"t1","name":"Perceptron and Activation","status":"not-started"},{"id":"t2","name":"Backpropagation","status":"not-started"}]}]'::jsonb)
  ON CONFLICT DO NOTHING;
END;
$$;

GRANT EXECUTE ON FUNCTION seed_default_curriculum(uuid) TO authenticated;

-- ============================================
-- 2. Insert new subjects for existing users
-- ============================================
INSERT INTO subjects (user_id, name, code, semester, credits, status, description, color, units)
SELECT DISTINCT su.user_id, v.name, v.code, v.semester, v.credits, v.status, v.description, v.color, v.units
FROM (SELECT DISTINCT user_id FROM subjects) su
CROSS JOIN (VALUES
  ('Discrete Mathematics', 'BCA-102', 1, 3, 'completed',
   'Set theory, logic, relations, functions, combinatorics, graph theory, and mathematical proofs for computer science.',
   'accent',
   '[{"id":"u1","name":"Set Theory and Logic","topics":[{"id":"t1","name":"Sets and Operations","status":"revised"},{"id":"t2","name":"Propositional Logic","status":"revised"},{"id":"t3","name":"Predicate Logic","status":"revised"}]},{"id":"u2","name":"Relations and Functions","topics":[{"id":"t1","name":"Properties of Relations","status":"revised"},{"id":"t2","name":"Equivalence Relations","status":"revised"},{"id":"t3","name":"Functions and Composition","status":"revised"}]},{"id":"u3","name":"Combinatorics","topics":[{"id":"t1","name":"Permutations and Combinations","status":"revised"},{"id":"t2","name":"Pigeonhole Principle","status":"revised"}]},{"id":"u4","name":"Graph Theory","topics":[{"id":"t1","name":"Graphs and Trees","status":"revised"},{"id":"t2","name":"Euler and Hamiltonian Paths","status":"revised"}]}]'::jsonb),
  ('Computer Organization & Architecture', 'BCA-202', 2, 4, 'completed',
   'Digital logic, computer arithmetic, CPU architecture, memory hierarchy, and input/output systems.',
   'brand',
   '[{"id":"u1","name":"Digital Logic","topics":[{"id":"t1","name":"Boolean Algebra","status":"revised"},{"id":"t2","name":"Logic Gates","status":"revised"},{"id":"t3","name":"Karnaugh Maps","status":"revised"}]},{"id":"u2","name":"Computer Arithmetic","topics":[{"id":"t1","name":"Number Systems","status":"revised"},{"id":"t2","name":"Arithmetic Operations","status":"revised"}]},{"id":"u3","name":"CPU Architecture","topics":[{"id":"t1","name":"Instruction Cycle","status":"revised"},{"id":"t2","name":"Pipelining","status":"revised"},{"id":"t3","name":"RISC vs CISC","status":"revised"}]},{"id":"u4","name":"Memory and I/O","topics":[{"id":"t1","name":"Memory Hierarchy","status":"revised"},{"id":"t2","name":"Cache Memory","status":"revised"},{"id":"t3","name":"I/O Techniques","status":"revised"}]}]'::jsonb),
  ('Web Programming', 'BCA-506', 5, 4, 'active',
   'Server-side web development with PHP, Node.js, REST APIs, session management, and web application architecture.',
   'accent',
   '[{"id":"u1","name":"Server-Side Programming","topics":[{"id":"t1","name":"PHP Fundamentals","status":"learning"},{"id":"t2","name":"Node.js and Express","status":"not-started"},{"id":"t3","name":"Form Handling","status":"not-started"}]},{"id":"u2","name":"REST APIs","topics":[{"id":"t1","name":"API Design Principles","status":"not-started"},{"id":"t2","name":"CRUD Operations","status":"not-started"},{"id":"t3","name":"Authentication and JWT","status":"not-started"}]},{"id":"u3","name":"Session and State Management","topics":[{"id":"t1","name":"Cookies and Sessions","status":"not-started"},{"id":"t2","name":"State in SPA","status":"not-started"}]},{"id":"u4","name":"Web Security and Deployment","topics":[{"id":"t1","name":"SQL Injection and XSS","status":"not-started"},{"id":"t2","name":"Web Hosting and CI/CD","status":"not-started"}]}]'::jsonb),
  ('Cloud Computing', 'BCA-602', 6, 4, 'upcoming',
   'Cloud service models, virtualization, AWS/Azure fundamentals, containerization, and cloud deployment.',
   'accent',
   '[{"id":"u1","name":"Cloud Fundamentals","topics":[{"id":"t1","name":"Service Models (IaaS, PaaS, SaaS)","status":"not-started"},{"id":"t2","name":"Deployment Models","status":"not-started"}]},{"id":"u2","name":"Virtualization and Containers","topics":[{"id":"t1","name":"Virtual Machines","status":"not-started"},{"id":"t2","name":"Docker Containers","status":"not-started"},{"id":"t3","name":"Kubernetes Basics","status":"not-started"}]},{"id":"u3","name":"Cloud Platforms","topics":[{"id":"t1","name":"AWS Services","status":"not-started"},{"id":"t2","name":"Azure Services","status":"not-started"}]},{"id":"u4","name":"Cloud Deployment and Security","topics":[{"id":"t1","name":"CI/CD Pipelines","status":"not-started"},{"id":"t2","name":"Cloud Security","status":"not-started"}]}]'::jsonb),
  ('Mobile App Development', 'BCA-603', 6, 3, 'upcoming',
   'Android and iOS app development, mobile UI design, cross-platform frameworks, and app deployment.',
   'brand',
   '[{"id":"u1","name":"Mobile Development Overview","topics":[{"id":"t1","name":"Mobile Platforms","status":"not-started"},{"id":"t2","name":"App Lifecycle","status":"not-started"}]},{"id":"u2","name":"Android Development","topics":[{"id":"t1","name":"Android Architecture","status":"not-started"},{"id":"t2","name":"UI Components","status":"not-started"},{"id":"t3","name":"Intents and Activities","status":"not-started"}]},{"id":"u3","name":"Cross-Platform Development","topics":[{"id":"t1","name":"React Native","status":"not-started"},{"id":"t2","name":"Flutter","status":"not-started"}]},{"id":"u4","name":"App Deployment","topics":[{"id":"t1","name":"Testing and Debugging","status":"not-started"},{"id":"t2","name":"App Store Publishing","status":"not-started"}]}]'::jsonb),
  ('Cyber Security', 'BCA-604', 6, 3, 'upcoming',
   'Information security principles, cryptography, network security, ethical hacking, and security policies.',
   'warning',
   '[{"id":"u1","name":"Security Fundamentals","topics":[{"id":"t1","name":"CIA Triad","status":"not-started"},{"id":"t2","name":"Threats and Vulnerabilities","status":"not-started"}]},{"id":"u2","name":"Cryptography","topics":[{"id":"t1","name":"Symmetric Encryption","status":"not-started"},{"id":"t2","name":"Asymmetric Encryption","status":"not-started"},{"id":"t3","name":"Hash Functions and Digital Signatures","status":"not-started"}]},{"id":"u3","name":"Network Security","topics":[{"id":"t1","name":"Firewalls and IDS","status":"not-started"},{"id":"t2","name":"VPN and SSL/TLS","status":"not-started"}]},{"id":"u4","name":"Ethical Hacking","topics":[{"id":"t1","name":"Penetration Testing","status":"not-started"},{"id":"t2","name":"OWASP Top 10","status":"not-started"}]}]'::jsonb),
  ('Machine Learning', 'BCA-605', 6, 4, 'upcoming',
   'Supervised and unsupervised learning, regression, classification, neural networks, and model evaluation.',
   'accent',
   '[{"id":"u1","name":"ML Fundamentals","topics":[{"id":"t1","name":"Types of Learning","status":"not-started"},{"id":"t2","name":"Training and Testing","status":"not-started"},{"id":"t3","name":"Overfitting and Regularization","status":"not-started"}]},{"id":"u2","name":"Supervised Learning","topics":[{"id":"t1","name":"Linear Regression","status":"not-started"},{"id":"t2","name":"Logistic Regression","status":"not-started"},{"id":"t3","name":"Decision Trees","status":"not-started"}]},{"id":"u3","name":"Unsupervised Learning","topics":[{"id":"t1","name":"K-Means Clustering","status":"not-started"},{"id":"t2","name":"Hierarchical Clustering","status":"not-started"}]},{"id":"u4","name":"Neural Networks","topics":[{"id":"t1","name":"Perceptron and Activation","status":"not-started"},{"id":"t2","name":"Backpropagation","status":"not-started"}]}]'::jsonb)
) AS v(name, code, semester, credits, status, description, color, units)
WHERE NOT EXISTS (
  SELECT 1 FROM subjects s WHERE s.user_id = su.user_id AND s.code = v.code
);
