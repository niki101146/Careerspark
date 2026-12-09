from django.core.management.base import BaseCommand

from accounts.models import Company, User
from aptitude.models import Question, Test
from jobs.models import Job

# (title, category, difficulty, minutes, [(question, a, b, c, d, correct)])
TESTS = [
    ("Quantitative Aptitude Basics", "Quantitative", "Easy", 10, None),
    ("Logical Reasoning Basics", "Reasoning", "Easy", 10, None),
    ("Percentages, Profit & Loss", "Quantitative", "Easy", 10, [
        ("What is 25% of 480?", "100", "110", "120", "130", "c"),
        ("A shirt costs ₹800 and gets a 10% discount. What is the new price?", "₹700", "₹720", "₹740", "₹760", "b"),
        ("Cost price ₹500, selling price ₹600. What is the profit percentage?", "15%", "20%", "25%", "30%", "b"),
        ("40 is what percentage of 250?", "12%", "14%", "16%", "18%", "c"),
        ("A price rises 20% and then falls 20%. What is the net change?", "No change", "4% decrease", "4% increase", "2% decrease", "b"),
        ("An item sold at ₹450 gives a 10% loss. What was the cost price?", "₹480", "₹500", "₹520", "₹540", "b"),
        ("If 15% of a number is 60, what is the number?", "300", "350", "400", "450", "c"),
        ("A town of 10,000 people grows 10% each year for 2 years. Population now?", "11,000", "12,000", "12,100", "12,200", "c"),
    ]),
    ("Time, Speed & Distance", "Quantitative", "Medium", 12, [
        ("A car runs at 60 km/h for 2.5 hours. Distance covered?", "120 km", "130 km", "150 km", "160 km", "c"),
        ("Convert 36 km/h into m/s.", "5", "8", "10", "12", "c"),
        ("A car covers 240 km in 4 hours. What is its speed?", "50 km/h", "60 km/h", "70 km/h", "80 km/h", "b"),
        ("How long to cover 90 km at 45 km/h?", "1 hour", "1.5 hours", "2 hours", "2.5 hours", "c"),
        ("Two trains move in opposite directions at 100 km/h and 80 km/h. Relative speed?", "20 km/h", "80 km/h", "100 km/h", "180 km/h", "d"),
        ("How far does a person walking at 6 km/h go in 30 minutes?", "2 km", "3 km", "4 km", "6 km", "b"),
        ("A 150 m long train at 15 m/s passes a pole in how many seconds?", "5", "8", "10", "15", "c"),
        ("30 km at 60 km/h, then 30 km back at 40 km/h. Average speed?", "45 km/h", "48 km/h", "50 km/h", "52 km/h", "b"),
    ]),
    ("Number Series & Patterns", "Reasoning", "Easy", 8, [
        ("3, 6, 9, 12, ?", "14", "15", "16", "18", "b"),
        ("2, 6, 18, 54, ?", "108", "162", "148", "216", "b"),
        ("1, 4, 9, 16, ?", "20", "24", "25", "36", "c"),
        ("100, 90, 80, 70, ?", "50", "60", "65", "75", "b"),
        ("1, 1, 2, 3, 5, 8, ?", "11", "12", "13", "14", "c"),
        ("5, 10, 20, 40, ?", "60", "70", "80", "90", "c"),
        ("2, 3, 5, 7, 11, ?", "12", "13", "14", "15", "b"),
        ("81, 27, 9, 3, ?", "0", "1", "2", "6", "b"),
    ]),
    ("Logical Reasoning: Puzzles", "Reasoning", "Medium", 12, [
        ("All roses are flowers. Some flowers fade quickly. Which is certainly true?", "All flowers are roses", "Some roses fade quickly", "All roses are flowers", "No rose fades", "c"),
        ("Ravi is taller than Sam. Sam is taller than Tom. Who is the shortest?", "Ravi", "Sam", "Tom", "Cannot say", "c"),
        ("A man points to a boy: 'He is the son of my father's only son.' Who is the boy?", "His nephew", "His brother", "His son", "His father", "c"),
        ("If A=1, B=2, C=3 and so on, what is the value of BAD (2+1+4)?", "5", "6", "7", "8", "c"),
        ("Walk 5 km north, 5 km east, then 5 km south. How far are you from the start?", "0 km", "5 km", "10 km", "15 km", "b"),
        ("Odd one out: Triangle, Square, Circle, Pentagon", "Triangle", "Square", "Circle", "Pentagon", "c"),
        ("What is the angle between the clock hands at 3:00?", "60°", "75°", "90°", "120°", "c"),
        ("Today is Monday. What day is it after 10 days?", "Wednesday", "Thursday", "Friday", "Saturday", "b"),
    ]),
    ("Verbal Ability", "Verbal", "Easy", 8, [
        ("Synonym of 'rapid':", "Slow", "Quick", "Weak", "Heavy", "b"),
        ("Antonym of 'ancient':", "Old", "Modern", "Historic", "Antique", "b"),
        ("Choose the correct sentence: She ___ to school every day.", "go", "goes", "going", "gone", "b"),
        ("Plural of 'child':", "Childs", "Childes", "Children", "Childrens", "c"),
        ("Choose the correct spelling:", "Recieve", "Receive", "Receeve", "Receve", "b"),
        ("He has been working here ___ 2020.", "for", "since", "from", "during", "b"),
        ("'To break the ice' means:", "Start a conversation", "Break a glass", "Feel cold", "End an argument", "a"),
        ("If I ___ you, I would apologise.", "am", "was", "were", "be", "c"),
    ]),
    ("Programming Basics", "Technical", "Medium", 10, [
        ("Which of these is NOT a programming language?", "Python", "Java", "HTML", "C++", "c"),
        ("What does print(2 ** 3) output in Python?", "5", "6", "8", "9", "c"),
        ("Which keyword defines a function in Python?", "func", "def", "define", "fun", "b"),
        ("Which data structure follows LIFO?", "Queue", "Stack", "Array", "Tree", "b"),
        ("In JavaScript, which keyword declares a block-scoped variable?", "var", "let", "int", "dim", "b"),
        ("Time complexity of binary search:", "O(n)", "O(log n)", "O(n²)", "O(1)", "b"),
        ("Which symbol starts a single-line comment in Python?", "//", "#", "/*", "--", "b"),
        ("What does len([1, 2, 3, 4]) return?", "3", "4", "5", "Error", "b"),
    ]),
    ("Web Development Basics", "Technical", "Easy", 8, [
        ("HTML stands for:", "Hyper Text Markup Language", "High Text Machine Language", "Hyperlinks and Text Markup Language", "Home Tool Markup Language", "a"),
        ("Which CSS property changes text colour?", "font-color", "text-color", "color", "fgcolor", "c"),
        ("Which tag creates a hyperlink?", "<link>", "<a>", "<href>", "<url>", "b"),
        ("Which HTTP method is normally used to create data?", "GET", "POST", "DELETE", "HEAD", "b"),
        ("React is a:", "Database", "JavaScript library", "Operating system", "Browser", "b"),
        ("HTTP status code for 'Not Found':", "200", "301", "404", "500", "c"),
        ("Which of these is a JavaScript library?", "Django", "Flask", "React", "Laravel", "c"),
        ("Which Flexbox property aligns items along the main axis?", "align-items", "justify-content", "flex-wrap", "order", "b"),
    ]),
    ("Database & SQL", "Technical", "Medium", 10, [
        ("Which SQL command reads data from a table?", "GET", "SELECT", "OPEN", "READ", "b"),
        ("Which clause filters rows?", "ORDER BY", "GROUP BY", "WHERE", "LIMIT", "c"),
        ("A primary key must be:", "Duplicate", "Null", "Unique", "Text only", "c"),
        ("Which statement removes all rows but keeps the table?", "DROP TABLE", "TRUNCATE TABLE", "ALTER TABLE", "RENAME TABLE", "b"),
        ("Which JOIN returns only matching rows from both tables?", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "a"),
        ("Which function counts rows?", "SUM", "COUNT", "AVG", "MAX", "b"),
        ("PostgreSQL is a:", "NoSQL document store", "Relational database", "Spreadsheet", "Web browser", "b"),
        ("How do you sort results in descending order?", "ORDER BY col DESC", "SORT col DESC", "GROUP BY col", "ARRANGE col", "a"),
    ]),
    ("Data Interpretation Basics", "Quantitative", "Medium", 10, [
        ("A shop sold 40 shirts in Jan, 60 in Feb and 50 in Mar. Total sold?", "140", "150", "160", "170", "b"),
        ("Using the same data, average sales per month?", "45", "50", "55", "60", "b"),
        ("Percentage increase in sales from Jan (40) to Feb (60)?", "25%", "40%", "50%", "60%", "c"),
        ("In a pie chart, a 25% sector has an angle of:", "60°", "75°", "90°", "120°", "c"),
        ("A class has 30 boys and 20 girls. Ratio boys : girls?", "2 : 3", "3 : 2", "4 : 3", "5 : 3", "b"),
        ("Marks 70, 80, 90, 60, 100. What is the average?", "76", "80", "82", "85", "b"),
        ("Expenses of ₹12,000 from an income of ₹40,000 is what percentage?", "25%", "30%", "35%", "40%", "b"),
        ("What is the median of 3, 7, 5, 9, 1?", "3", "5", "7", "9", "b"),
    ]),
    ("Python Programming", "Programming", "Medium", 10, [
        ("What is the output?\nprint(type([]))", "<class 'list'>", "<class 'tuple'>", "<class 'dict'>", "<class 'set'>", "a"),
        ("Which of these is immutable in Python?", "list", "dict", "tuple", "set", "c"),
        ("What does this print?\nx = [1, 2, 3]\nx.append(4)\nprint(len(x))", "3", "4", "5", "Error", "b"),
        ("Which keyword is used to handle exceptions?", "catch", "except", "rescue", "handle", "b"),
        ("What is the output?\nprint(10 // 3)", "3.33", "3", "4", "3.0", "b"),
        ("What does range(1, 5) generate?", "1, 2, 3, 4, 5", "1, 2, 3, 4", "0, 1, 2, 3, 4", "2, 3, 4, 5", "b"),
        ("Which of these creates a dictionary?", "[1, 2]", "(1, 2)", "{'a': 1}", "{1, 2}", "c"),
        ("What is the output?\nprint('Py' * 3)", "PyPyPy", "Py3", "Py Py Py", "Error", "a"),
    ]),
    ("JavaScript Fundamentals", "Programming", "Medium", 10, [
        ("What is the output?\nconsole.log(typeof null)", "null", "object", "undefined", "number", "b"),
        ("Which method adds an element to the end of an array?", "push()", "pop()", "shift()", "unshift()", "a"),
        ("What does === check?", "Value only", "Value and type", "Type only", "Reference only", "b"),
        ("What is the output?\nconsole.log(2 + '2')", "4", "22", "NaN", "Error", "b"),
        ("Which keyword declares a constant?", "var", "let", "const", "static", "c"),
        ("What does JSON.parse() do?", "Converts an object to a string", "Converts a JSON string to an object", "Sends an HTTP request", "Sorts an array", "b"),
        ("Which of these is NOT a JavaScript data type?", "String", "Boolean", "Float", "Symbol", "c"),
        ("What is the output?\nconsole.log([1, 2, 3].map(x => x * 2))", "[2, 4, 6]", "[1, 2, 3]", "6", "[2, 4]", "a"),
    ]),
    ("Java & OOP Concepts", "Programming", "Medium", 10, [
        ("Which concept lets a class acquire the properties of another class?", "Encapsulation", "Inheritance", "Polymorphism", "Abstraction", "b"),
        ("Which keyword creates an object in Java?", "create", "new", "make", "object", "b"),
        ("What is method overloading?", "Same method name with different parameters", "Same name and parameters in a subclass", "Hiding data in a class", "Deleting a method", "a"),
        ("Which method is the entry point of a Java program?", "start()", "main()", "run()", "init()", "b"),
        ("Encapsulation is achieved by using:", "Private fields with public getters and setters", "Only public fields", "Only static methods", "Only interfaces", "a"),
        ("Which of these cannot be instantiated directly?", "A concrete class", "An abstract class", "A subclass", "A wrapper class", "b"),
        ("What is the default value of an int instance variable in Java?", "0", "null", "1", "undefined", "a"),
        ("Which keyword refers to the parent class?", "this", "parent", "super", "base", "c"),
    ]),
    ("C Programming", "Programming", "Medium", 10, [
        ("Which header file is needed for printf()?", "<stdlib.h>", "<stdio.h>", "<string.h>", "<math.h>", "b"),
        ("What is the usual size of an int in C today?", "1 byte", "2 bytes", "4 bytes", "8 bytes", "c"),
        ('What is the output?\nint a = 5;\nprintf("%d", a++);', "5", "6", "4", "Error", "a"),
        ("Which operator gives the address of a variable?", "*", "&", "#", "@", "b"),
        ("An array index in C starts from:", "0", "1", "-1", "2", "a"),
        ("Which function copies one string into another?", "strcat()", "strcpy()", "strcmp()", "strlen()", "b"),
        ("What does a pointer store?", "A value", "A memory address", "A function body", "A file name", "b"),
        ("Which loop always runs at least once?", "for", "while", "do-while", "foreach", "c"),
    ]),
    ("Data Structures & Algorithms", "Programming", "Hard", 12, [
        ("Time complexity of accessing an array element by index:", "O(n)", "O(log n)", "O(1)", "O(n²)", "c"),
        ("Which data structure follows FIFO?", "Stack", "Queue", "Tree", "Graph", "b"),
        ("Worst-case time complexity of bubble sort:", "O(n)", "O(n log n)", "O(n²)", "O(log n)", "c"),
        ("Which traversal visits nodes level by level?", "DFS", "BFS", "Inorder", "Postorder", "b"),
        ("Binary search requires the array to be:", "Unsorted", "Sorted", "Of size power of 2", "Made of unique strings", "b"),
        ("Which data structure does recursion use internally?", "Queue", "Stack", "Heap only", "Hash table", "b"),
        ("Average lookup time in a hash table:", "O(1)", "O(n)", "O(log n)", "O(n log n)", "a"),
        ("How many edges does a tree with n nodes have?", "n", "n - 1", "n + 1", "2n", "b"),
    ]),
    ("Output Prediction (Code Snippets)", "Programming", "Hard", 12, [
        ("What is printed?\nx = 5\ny = x\nx = 10\nprint(y)", "5", "10", "15", "Error", "a"),
        ("What is printed?\nfor i in range(3):\n    print(i, end=' ')", "0 1 2", "1 2 3", "0 1 2 3", "1 2", "a"),
        ("What is printed?\na = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)", "[1, 2, 3]", "[1, 2, 3, 4]", "[4]", "Error", "b"),
        ("What is logged?\nlet a = 1;\n{ let a = 2; }\nconsole.log(a);", "1", "2", "undefined", "Error", "a"),
        ("What is printed?\nprint(bool(''), bool('a'))", "False True", "True False", "False False", "True True", "a"),
        ("What is printed?\nint i = 0;\nwhile (i < 3) i++;\nprintf(\"%d\", i);", "2", "3", "4", "0", "b"),
        ("What is printed?\ndef f(n):\n    return 1 if n <= 1 else n * f(n - 1)\nprint(f(4))", "24", "12", "10", "16", "a"),
        ("What is printed?\ns = 'hello'\nprint(s[1:3])", "he", "el", "ell", "hel", "b"),
    ]),
]

OLD_QS = {
    "Quantitative Aptitude Basics": [
        ("What is 15% of 200?", "20", "25", "30", "35", "c"),
        ("A train travels 120 km in 2 hours. What is its speed?", "50 km/h", "60 km/h", "70 km/h", "80 km/h", "b"),
        ("If 5 pens cost ₹50, what do 8 pens cost?", "₹70", "₹75", "₹80", "₹85", "c"),
        ("What is the average of 10, 20 and 30?", "15", "20", "25", "30", "b"),
    ],
    "Logical Reasoning Basics": [
        ("Find the next number: 2, 4, 8, 16, ?", "24", "30", "32", "64", "c"),
        ("All cats are animals. Some animals are pets. Which is definitely true?", "All cats are pets", "Some cats are pets", "All cats are animals", "No cat is a pet", "c"),
        ("Odd one out: Apple, Mango, Carrot, Banana", "Apple", "Mango", "Carrot", "Banana", "c"),
        ("If A = 1, B = 2, what is the value of C + D?", "5", "6", "7", "8", "c"),
    ],
}


class Command(BaseCommand):
    help = "Create demo users, jobs and aptitude tests. Safe to run again: it only adds what is missing."

    def add_arguments(self, parser):
        parser.add_argument("--tests-only", action="store_true", help="Only create aptitude tests (no demo users or jobs). Used on production.")

    def handle(self, *args, **opts):
        added = 0
        if not opts.get("tests_only"):
            added = self._users_and_jobs()

        n_tests = 0
        for title, cat, diff, mins, qs in TESTS:
            t, new = Test.objects.get_or_create(title=title, defaults=dict(category=cat, difficulty=diff, duration_minutes=mins))
            if not new:
                t.difficulty, t.category = diff, cat
                t.save(update_fields=["difficulty", "category"])
            if not t.questions.exists():
                for q, a, b, c, d, ans in (qs or OLD_QS[title]):
                    Question.objects.create(test=t, text=q, option_a=a, option_b=b, option_c=c, option_d=d, correct=ans)
                n_tests += 1
        self.stdout.write(self.style.SUCCESS(f"Done. {added} new jobs, {n_tests} new tests."))

    def _users_and_jobs(self):
        if not User.objects.filter(username="student").exists():
            User.objects.create_user("student", "student@example.com", "demo12345", role="seeker",
                                     first_name="Demo Student", skills="python, django, react, sql",
                                     education="BCA")
        companies = [("techwave", "TechWave Solutions", "Chennai"), ("greenleaf", "GreenLeaf Retail", "Bengaluru")]
        for uname, cname, loc in companies:
            if not User.objects.filter(username=uname).exists():
                u = User.objects.create_user(uname, f"{uname}@example.com", "demo12345", role="company")
                Company.objects.create(user=u, name=cname, location=loc)

        tw, gl = Company.objects.get(user__username="techwave"), Company.objects.get(user__username="greenleaf")
        jobs = [
            (tw, "Full Stack Developer Intern", "internship", "react, django, postgresql, python", "₹15,000/mo", "Chennai"),
            (tw, "Junior Python Developer", "job", "python, django, sql, git", "₹3.2 LPA", "Chennai"),
            (gl, "Frontend Developer", "job", "react, javascript, css, html", "₹3.8 LPA", "Remote"),
            (gl, "Data Entry Intern", "internship", "excel, typing, sql", "₹8,000/mo", "Bengaluru"),
            (tw, "QA Tester", "job", "testing, selenium, python", "₹3 LPA", "Coimbatore"),
            (tw, "UI/UX Design Intern", "internship", "figma, css, html, design", "₹10,000/mo", "Chennai"),
            (gl, "Backend Developer (Django)", "job", "python, django, postgresql, rest", "₹4.5 LPA", "Bengaluru"),
            (gl, "Digital Marketing Intern", "internship", "seo, content, canva, excel", "₹7,000/mo", "Remote"),
            (tw, "React Native Developer", "job", "react, javascript, mobile, git", "₹5 LPA", "Hyderabad"),
            (gl, "Customer Support Executive", "job", "communication, english, typing", "₹2.4 LPA", "Madurai"),
        ]
        added = 0
        for c, t, ty, sk, sal, loc in jobs:
            _, new = Job.objects.get_or_create(
                company=c, title=t,
                defaults=dict(job_type=ty, skills=sk, salary=sal, location=loc,
                              description=f"{c.name} is hiring a {t}. You will work with a friendly team on real projects, "
                                          f"get mentoring from senior colleagues and grow quickly."))
            added += new
        return added
