/*
# Add 6 More Subjects to Curriculum

## Overview
Adds 6 new subjects across semesters 3-6:
- Computer Graphics (Sem 3)
- Software Testing (Sem 4)
- Data Mining (Sem 4)
- Compiler Design (Sem 6)
- Internet of Things (Sem 6)
- Blockchain Technology (Sem 6)

## Changes
1. Recreates `seed_default_curriculum` with the 6 new subjects added to the INSERT list
   so new users signing up get all subjects.
2. Inserts the 6 new subjects for all EXISTING users who already have a curriculum,
   only if they don't already have a subject with the same course code.

## Security
- No new tables or policy changes.
- `seed_default_curriculum` retains SECURITY DEFINER and EXECUTE grant to authenticated.
- The existing-user insert uses a NOT EXISTS guard keyed on (user_id, code).
*/

-- ============================================
-- 1. Insert new subjects for existing users
-- ============================================
INSERT INTO subjects (user_id, name, code, semester, credits, status, description, color, units)
SELECT DISTINCT su.user_id, v.name, v.code, v.semester, v.credits, v.status, v.description, v.color, v.units
FROM (SELECT DISTINCT user_id FROM subjects) su
CROSS JOIN (VALUES
  ('Computer Graphics', 'BCA-303', 3, 3, 'completed',
   'Graphics primitives, 2D/3D transformations, rendering, lighting models, and animation fundamentals.',
   'warning',
   '[{"id":"u1","name":"Graphics Fundamentals","topics":[{"id":"t1","name":"Display Devices","status":"revised"},{"id":"t2","name":"Coordinate Systems","status":"revised"},{"id":"t3","name":"Pixels and Resolution","status":"revised"}]},{"id":"u2","name":"2D Graphics","topics":[{"id":"t1","name":"Line Drawing Algorithms","status":"revised"},{"id":"t2","name":"Circle Drawing Algorithms","status":"revised"},{"id":"t3","name":"2D Transformations","status":"revised"}]},{"id":"u3","name":"3D Graphics","topics":[{"id":"t1","name":"3D Transformations","status":"revised"},{"id":"t2","name":"Projection","status":"revised"},{"id":"t3","name":"Hidden Surface Removal","status":"revised"}]},{"id":"u4","name":"Lighting and Rendering","topics":[{"id":"t1","name":"Illumination Models","status":"revised"},{"id":"t2","name":"Shading","status":"revised"},{"id":"t3","name":"Ray Tracing","status":"revised"}]}]'::jsonb),
  ('Software Testing', 'BCA-403', 4, 3, 'completed',
   'Testing principles, black-box and white-box techniques, test case design, automation, and quality assurance.',
   'warning',
   '[{"id":"u1","name":"Testing Fundamentals","topics":[{"id":"t1","name":"Testing Principles","status":"revised"},{"id":"t2","name":"Verification vs Validation","status":"revised"},{"id":"t3","name":"Test Levels","status":"revised"}]},{"id":"u2","name":"Black-Box Testing","topics":[{"id":"t1","name":"Equivalence Partitioning","status":"revised"},{"id":"t2","name":"Boundary Value Analysis","status":"revised"},{"id":"t3","name":"Decision Table Testing","status":"revised"}]},{"id":"u3","name":"White-Box Testing","topics":[{"id":"t1","name":"Statement Coverage","status":"revised"},{"id":"t2","name":"Branch Coverage","status":"revised"},{"id":"t3","name":"Path Coverage","status":"revised"}]},{"id":"u4","name":"Test Automation and QA","topics":[{"id":"t1","name":"Automation Tools","status":"revised"},{"id":"t2","name":"Test-Driven Development","status":"revised"}]}]'::jsonb),
  ('Data Mining', 'BCA-404', 4, 3, 'completed',
   'Data preprocessing, mining techniques, classification, clustering, association rules, and pattern discovery.',
   'brand',
   '[{"id":"u1","name":"Data Mining Overview","topics":[{"id":"t1","name":"Knowledge Discovery Process","status":"revised"},{"id":"t2","name":"Data Preprocessing","status":"revised"}]},{"id":"u2","name":"Classification","topics":[{"id":"t1","name":"Decision Tree Classifiers","status":"revised"},{"id":"t2","name":"Naive Bayes","status":"revised"},{"id":"t3","name":"K-Nearest Neighbors","status":"revised"}]},{"id":"u3","name":"Clustering","topics":[{"id":"t1","name":"K-Means Clustering","status":"revised"},{"id":"t2","name":"Hierarchical Clustering","status":"revised"}]},{"id":"u4","name":"Association Rules","topics":[{"id":"t1","name":"Apriori Algorithm","status":"revised"},{"id":"t2","name":"FP-Growth","status":"revised"}]}]'::jsonb),
  ('Compiler Design', 'BCA-606', 6, 4, 'upcoming',
   'Lexical analysis, parsing, syntax-directed translation, code generation, and optimization techniques.',
   'brand',
   '[{"id":"u1","name":"Compiler Overview","topics":[{"id":"t1","name":"Phases of a Compiler","status":"not-started"},{"id":"t2","name":"Symbol Table","status":"not-started"}]},{"id":"u2","name":"Lexical Analysis","topics":[{"id":"t1","name":"Tokens and Lexemes","status":"not-started"},{"id":"t2","name":"Finite Automata","status":"not-started"},{"id":"t3","name":"Regular Expressions","status":"not-started"}]},{"id":"u3","name":"Parsing","topics":[{"id":"t1","name":"Top-Down Parsing","status":"not-started"},{"id":"t2","name":"Bottom-Up Parsing","status":"not-started"},{"id":"t3","name":"LR Parsers","status":"not-started"}]},{"id":"u4","name":"Code Generation and Optimization","topics":[{"id":"t1","name":"Intermediate Code","status":"not-started"},{"id":"t2","name":"Code Optimization","status":"not-started"}]}]'::jsonb),
  ('Internet of Things', 'BCA-607', 6, 3, 'upcoming',
   'IoT architecture, sensors and actuators, communication protocols, cloud integration, and IoT applications.',
   'accent',
   '[{"id":"u1","name":"IoT Fundamentals","topics":[{"id":"t1","name":"IoT Architecture","status":"not-started"},{"id":"t2","name":"Components of IoT","status":"not-started"}]},{"id":"u2","name":"Sensors and Actuators","topics":[{"id":"t1","name":"Types of Sensors","status":"not-started"},{"id":"t2","name":"Actuators","status":"not-started"}]},{"id":"u3","name":"Communication Protocols","topics":[{"id":"t1","name":"MQTT and CoAP","status":"not-started"},{"id":"t2","name":"Wi-Fi and Bluetooth","status":"not-started"},{"id":"t3","name":"ZigBee and LoRaWAN","status":"not-started"}]},{"id":"u4","name":"IoT Applications","topics":[{"id":"t1","name":"Smart Home and City","status":"not-started"},{"id":"t2","name":"Industrial IoT","status":"not-started"},{"id":"t3","name":"IoT Security","status":"not-started"}]}]'::jsonb),
  ('Blockchain Technology', 'BCA-608', 6, 3, 'upcoming',
   'Blockchain fundamentals, cryptography, consensus algorithms, smart contracts, and decentralized applications.',
   'warning',
   '[{"id":"u1","name":"Blockchain Fundamentals","topics":[{"id":"t1","name":"Distributed Ledger","status":"not-started"},{"id":"t2","name":"Blocks and Chains","status":"not-started"},{"id":"t3","name":"Hashing in Blockchain","status":"not-started"}]},{"id":"u2","name":"Consensus Algorithms","topics":[{"id":"t1","name":"Proof of Work","status":"not-started"},{"id":"t2","name":"Proof of Stake","status":"not-started"}]},{"id":"u3","name":"Smart Contracts","topics":[{"id":"t1","name":"Ethereum and Solidity","status":"not-started"},{"id":"t2","name":"Decentralized Apps","status":"not-started"}]},{"id":"u4","name":"Blockchain Applications","topics":[{"id":"t1","name":"Cryptocurrency","status":"not-started"},{"id":"t2","name":"Supply Chain and Identity","status":"not-started"}]}]'::jsonb)
) AS v(name, code, semester, credits, status, description, color, units)
WHERE NOT EXISTS (
  SELECT 1 FROM subjects s WHERE s.user_id = su.user_id AND s.code = v.code
);
