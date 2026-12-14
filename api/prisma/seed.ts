
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

interface SeedBook {
  title: string;
  author: string;
  isbn: string;
  genreSlug: string;
  totalCopies: number;
  availableCopies: number;
}

const GENRES = [
  { name: 'African & Diaspora Fiction', slug: 'african-diaspora-fiction' },
  { name: 'World Literary Classics', slug: 'world-literary-classics' },
  { name: 'Science Fiction & Fantasy', slug: 'science-fiction-fantasy' },
  { name: 'Historical Fiction & Epics', slug: 'historical-fiction-epics' },
  { name: 'Mystery, Thriller & Adventure', slug: 'mystery-thriller-adventure' },
  { name: 'Non-Fiction & Philosophy', slug: 'non-fiction-philosophy' },
];

const PATRON_NAMES = [
  'Amina Wanjiku',
  'Brian Ochieng',
  'Claire Mutua',
  'David Kamau',
  'Esther Akinyi',
  'Felix Kiprop',
  'Grace Njoroge',
  'Hassan Mohamed',
  'Irene Chebet',
  'James Mwangi',
  'Kendi Kathure',
  'Liam Otieno',
];

const SPACES = [
  {
    name: 'Quiet Reading Room',
    capacity: 24,
    description:
      'Silent individual study desks with natural lighting, reading lamps, and power outlets.',
  },
  {
    name: 'Collaborative Pod A',
    capacity: 6,
    description:
      'Enclosed group study room equipped with a whiteboard and presentation screen.',
  },
  {
    name: 'Collaborative Pod B',
    capacity: 8,
    description:
      'Medium group discussion room ideal for research teams and study circles.',
  },
  {
    name: 'Research & Archives Carrel',
    capacity: 12,
    description:
      'Dedicated quiet zone for thesis work, reference texts, and extended study sessions.',
  },
  {
    name: 'Seminar & Media Suite',
    capacity: 16,
    description:
      'Flexible presentation and seminar space with dual displays and acoustic panels.',
  },
  {
    name: 'Solo Focus Booths',
    capacity: 4,
    description:
      'Compact acoustic booths designed for distraction-free deep reading and exam prep.',
  },
];

const BOOKS: SeedBook[] = [
  // 1. African & Diaspora Fiction (16 books)
  { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '978-0385474542', genreSlug: 'african-diaspora-fiction', totalCopies: 5, availableCopies: 4 },
  { title: 'A Grain of Wheat', author: "Ngugi wa Thiong'o", isbn: '978-0143106760', genreSlug: 'african-diaspora-fiction', totalCopies: 4, availableCopies: 4 },
  { title: 'So Long a Letter', author: 'Mariama Ba', isbn: '978-1577662624', genreSlug: 'african-diaspora-fiction', totalCopies: 3, availableCopies: 3 },
  { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', isbn: '978-1400095209', genreSlug: 'african-diaspora-fiction', totalCopies: 4, availableCopies: 3 },
  { title: 'Disgrace', author: 'J.M. Coetzee', isbn: '978-0140296402', genreSlug: 'african-diaspora-fiction', totalCopies: 3, availableCopies: 3 },
  { title: 'Houseboy', author: 'Ferdinand Oyono', isbn: '978-1577663270', genreSlug: 'african-diaspora-fiction', totalCopies: 3, availableCopies: 2 },
  { title: 'Nervous Conditions', author: 'Tsitsi Dangarembga', isbn: '978-1541674592', genreSlug: 'african-diaspora-fiction', totalCopies: 4, availableCopies: 4 },
  { title: 'The Beautyful Ones Are Not Yet Born', author: 'Ayi Kwei Armah', isbn: '978-0435905408', genreSlug: 'african-diaspora-fiction', totalCopies: 3, availableCopies: 3 },
  { title: "July's People", author: 'Nadine Gordimer', isbn: '978-0140061406', genreSlug: 'african-diaspora-fiction', totalCopies: 2, availableCopies: 2 },
  { title: 'Season of Migration to the North', author: 'Tayeb Salih', isbn: '978-1590173022', genreSlug: 'african-diaspora-fiction', totalCopies: 3, availableCopies: 3 },
  { title: 'Afterlives', author: 'Abdulrazak Gurnah', isbn: '978-0593541883', genreSlug: 'african-diaspora-fiction', totalCopies: 3, availableCopies: 2 },
  { title: 'The Cairo Trilogy', author: 'Naguib Mahfouz', isbn: '978-0307269607', genreSlug: 'african-diaspora-fiction', totalCopies: 2, availableCopies: 2 },
  { title: 'A House for Mr Biswas', author: 'V.S. Naipaul', isbn: '978-0375707162', genreSlug: 'african-diaspora-fiction', totalCopies: 3, availableCopies: 3 },
  { title: 'Wide Sargasso Sea', author: 'Jean Rhys', isbn: '978-0393352566', genreSlug: 'african-diaspora-fiction', totalCopies: 4, availableCopies: 4 },
  { title: 'In the Castle of My Skin', author: 'George Lamming', isbn: '978-0393318296', genreSlug: 'african-diaspora-fiction', totalCopies: 2, availableCopies: 2 },
  { title: 'A Brief History of Seven Killings', author: 'Marlon James', isbn: '978-1594633942', genreSlug: 'african-diaspora-fiction', totalCopies: 2, availableCopies: 0 },

  // 2. World Literary Classics (29 books)
  { title: 'The Vegetarian', author: 'Han Kang', isbn: '978-1101906118', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'Please Look After Mom', author: 'Shin Kyung-sook', isbn: '978-0307739513', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'Norwegian Wood', author: 'Haruki Murakami', isbn: '978-0375704024', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 3 },
  { title: 'To Live', author: 'Yu Hua', isbn: '978-1400031863', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'The God of Small Things', author: 'Arundhati Roy', isbn: '978-0812979657', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: "Midnight's Children", author: 'Salman Rushdie', isbn: '978-0812976533', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 2 },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0060935467', genreSlug: 'world-literary-classics', totalCopies: 5, availableCopies: 5 },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '978-0743273565', genreSlug: 'world-literary-classics', totalCopies: 5, availableCopies: 4 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '978-0141439518', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'Jane Eyre', author: 'Charlotte Bronte', isbn: '978-0141441146', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'Wuthering Heights', author: 'Emily Bronte', isbn: '978-0141439556', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'Great Expectations', author: 'Charles Dickens', isbn: '978-0141439563', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'The Catcher in the Rye', author: 'J.D. Salinger', isbn: '978-0316769488', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'Moby-Dick', author: 'Herman Melville', isbn: '978-0142437247', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'The Grapes of Wrath', author: 'John Steinbeck', isbn: '978-0143039433', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 2 },
  { title: 'Crime and Punishment', author: 'Fyodor Dostoevsky', isbn: '978-0143058441', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'War and Peace', author: 'Leo Tolstoy', isbn: '978-0140447934', genreSlug: 'world-literary-classics', totalCopies: 2, availableCopies: 2 },
  { title: 'Anna Karenina', author: 'Leo Tolstoy', isbn: '978-0143035008', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'Madame Bovary', author: 'Gustave Flaubert', isbn: '978-0140449129', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'The Stranger', author: 'Albert Camus', isbn: '978-0679720201', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'The Count of Monte Cristo', author: 'Alexandre Dumas', isbn: '978-0140449266', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'One Hundred Years of Solitude', author: 'Gabriel Garcia Marquez', isbn: '978-0060883287', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 3 },
  { title: 'Beloved', author: 'Toni Morrison', isbn: '978-1400033416', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'The Color Purple', author: 'Alice Walker', isbn: '978-0156028356', genreSlug: 'world-literary-classics', totalCopies: 3, availableCopies: 3 },
  { title: 'Lolita', author: 'Vladimir Nabokov', isbn: '978-0679723400', genreSlug: 'world-literary-classics', totalCopies: 2, availableCopies: 2 },
  { title: 'Ulysses', author: 'James Joyce', isbn: '978-0141182803', genreSlug: 'world-literary-classics', totalCopies: 2, availableCopies: 2 },
  { title: 'The Old Man and the Sea', author: 'Ernest Hemingway', isbn: '978-0684801223', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'Of Mice and Men', author: 'John Steinbeck', isbn: '978-0140177398', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },
  { title: 'The Book Thief', author: 'Markus Zusak', isbn: '978-0375842207', genreSlug: 'world-literary-classics', totalCopies: 4, availableCopies: 4 },

  // 3. Science Fiction & Fantasy (22 books)
  { title: 'The Famished Road', author: 'Ben Okri', isbn: '978-0385425131', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: 'The Palm-Wine Drinkard', author: 'Amos Tutuola', isbn: '978-0802133632', genreSlug: 'science-fiction-fantasy', totalCopies: 2, availableCopies: 2 },
  { title: 'Who Fears Death', author: 'Nnedi Okorafor', isbn: '978-0451463364', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: 'Black Leopard, Red Wolf', author: 'Marlon James', isbn: '978-0735220188', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 2 },
  { title: 'Kim Jiyoung, Born 1982', author: 'Cho Nam-joo', isbn: '978-1635575811', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: 'The Three-Body Problem', author: 'Cixin Liu', isbn: '978-0765377067', genreSlug: 'science-fiction-fantasy', totalCopies: 4, availableCopies: 3 },
  { title: '1984', author: 'George Orwell', isbn: '978-0451524935', genreSlug: 'science-fiction-fantasy', totalCopies: 5, availableCopies: 0 },
  { title: 'Animal Farm', author: 'George Orwell', isbn: '978-0451526342', genreSlug: 'science-fiction-fantasy', totalCopies: 5, availableCopies: 5 },
  { title: 'Brave New World', author: 'Aldous Huxley', isbn: '978-0060850524', genreSlug: 'science-fiction-fantasy', totalCopies: 4, availableCopies: 4 },
  { title: 'Fahrenheit 451', author: 'Ray Bradbury', isbn: '978-1451673319', genreSlug: 'science-fiction-fantasy', totalCopies: 4, availableCopies: 4 },
  { title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', isbn: '978-0544003415', genreSlug: 'science-fiction-fantasy', totalCopies: 4, availableCopies: 3 },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '978-0547928227', genreSlug: 'science-fiction-fantasy', totalCopies: 5, availableCopies: 5 },
  { title: "Harry Potter and the Sorcerer's Stone", author: 'J.K. Rowling', isbn: '978-0590353427', genreSlug: 'science-fiction-fantasy', totalCopies: 5, availableCopies: 4 },
  { title: 'Dune', author: 'Frank Herbert', isbn: '978-0441172719', genreSlug: 'science-fiction-fantasy', totalCopies: 4, availableCopies: 4 },
  { title: "The Handmaid's Tale", author: 'Margaret Atwood', isbn: '978-0385490818', genreSlug: 'science-fiction-fantasy', totalCopies: 4, availableCopies: 4 },
  { title: 'Neuromancer', author: 'William Gibson', isbn: '978-0441569564', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: "The Hitchhiker's Guide to the Galaxy", author: 'Douglas Adams', isbn: '978-0345391803', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: 'Frankenstein', author: 'Mary Shelley', isbn: '978-0486282114', genreSlug: 'science-fiction-fantasy', totalCopies: 4, availableCopies: 4 },
  { title: 'Dracula', author: 'Bram Stoker', isbn: '978-0486411095', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: 'Foundation', author: 'Isaac Asimov', isbn: '978-0553293357', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: 'Do Androids Dream of Electric Sheep?', author: 'Philip K. Dick', isbn: '978-0345404473', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },
  { title: 'Slaughterhouse-Five', author: 'Kurt Vonnegut', isbn: '978-0385333849', genreSlug: 'science-fiction-fantasy', totalCopies: 3, availableCopies: 3 },

  // 4. Historical Fiction & Epics (13 books)
  { title: "God's Bits of Wood", author: 'Ousmane Sembene', isbn: '978-0385095860', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 3 },
  { title: 'The Shadow King', author: 'Maaza Mengiste', isbn: '978-0393358803', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 3 },
  { title: 'The Farming of Bones', author: 'Edwidge Danticat', isbn: '978-1616953492', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 2 },
  { title: 'Les Miserables', author: 'Victor Hugo', isbn: '978-0451419439', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 3 },
  { title: 'The Pillars of the Earth', author: 'Ken Follett', isbn: '978-0451166890', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 3 },
  { title: 'All the Light We Cannot See', author: 'Anthony Doerr', isbn: '978-1476746586', genreSlug: 'historical-fiction-epics', totalCopies: 4, availableCopies: 4 },
  { title: 'A Tale of Two Cities', author: 'Charles Dickens', isbn: '978-0141439600', genreSlug: 'historical-fiction-epics', totalCopies: 4, availableCopies: 4 },
  { title: 'The Name of the Rose', author: 'Umberto Eco', isbn: '978-0544176560', genreSlug: 'historical-fiction-epics', totalCopies: 2, availableCopies: 2 },
  { title: 'Memoirs of a Geisha', author: 'Arthur Golden', isbn: '978-0307275165', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 3 },
  { title: 'Doctor Zhivago', author: 'Boris Pasternak', isbn: '978-0307390950', genreSlug: 'historical-fiction-epics', totalCopies: 2, availableCopies: 2 },
  { title: 'I, Claudius', author: 'Robert Graves', isbn: '978-0679724773', genreSlug: 'historical-fiction-epics', totalCopies: 2, availableCopies: 2 },
  { title: 'The Red Tent', author: 'Anita Diamant', isbn: '978-0312195519', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 3 },
  { title: 'Wolf Hall', author: 'Hilary Mantel', isbn: '978-0312429980', genreSlug: 'historical-fiction-epics', totalCopies: 3, availableCopies: 3 },

  // 5. Mystery, Thriller & Adventure (12 books)
  { title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', isbn: '978-0140437713', genreSlug: 'mystery-thriller-adventure', totalCopies: 4, availableCopies: 4 },
  { title: 'And Then There Were None', author: 'Agatha Christie', isbn: '978-0062073488', genreSlug: 'mystery-thriller-adventure', totalCopies: 4, availableCopies: 3 },
  { title: 'Murder on the Orient Express', author: 'Agatha Christie', isbn: '978-0062073501', genreSlug: 'mystery-thriller-adventure', totalCopies: 4, availableCopies: 4 },
  { title: 'The Silence of the Lambs', author: 'Thomas Harris', isbn: '978-0312924584', genreSlug: 'mystery-thriller-adventure', totalCopies: 3, availableCopies: 3 },
  { title: 'The Da Vinci Code', author: 'Dan Brown', isbn: '978-0307474278', genreSlug: 'mystery-thriller-adventure', totalCopies: 4, availableCopies: 4 },
  { title: 'Gone Girl', author: 'Gillian Flynn', isbn: '978-0307588371', genreSlug: 'mystery-thriller-adventure', totalCopies: 3, availableCopies: 2 },
  { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', isbn: '978-0307949486', genreSlug: 'mystery-thriller-adventure', totalCopies: 3, availableCopies: 3 },
  { title: 'The Shining', author: 'Stephen King', isbn: '978-0307743657', genreSlug: 'mystery-thriller-adventure', totalCopies: 3, availableCopies: 3 },
  { title: 'Rebecca', author: 'Daphne du Maurier', isbn: '978-0385490993', genreSlug: 'mystery-thriller-adventure', totalCopies: 3, availableCopies: 3 },
  { title: 'The Maltese Falcon', author: 'Dashiell Hammett', isbn: '978-0679722649', genreSlug: 'mystery-thriller-adventure', totalCopies: 2, availableCopies: 2 },
  { title: 'Treasure Island', author: 'Robert Louis Stevenson', isbn: '978-0141321004', genreSlug: 'mystery-thriller-adventure', totalCopies: 4, availableCopies: 4 },
  { title: 'The Hound of the Baskervilles', author: 'Arthur Conan Doyle', isbn: '978-0141036144', genreSlug: 'mystery-thriller-adventure', totalCopies: 3, availableCopies: 3 },

  // 6. Non-Fiction & Philosophy (8 books)
  { title: 'Long Walk to Freedom', author: 'Nelson Mandela', isbn: '978-0316541138', genreSlug: 'non-fiction-philosophy', totalCopies: 5, availableCopies: 4 },
  { title: 'The Dark Child', author: 'Camara Laye', isbn: '978-0374506148', genreSlug: 'non-fiction-philosophy', totalCopies: 3, availableCopies: 3 },
  { title: 'The Diary of a Young Girl', author: 'Anne Frank', isbn: '978-0553296983', genreSlug: 'non-fiction-philosophy', totalCopies: 4, availableCopies: 4 },
  { title: "Man's Search for Meaning", author: 'Viktor Frankl', isbn: '978-0807014295', genreSlug: 'non-fiction-philosophy', totalCopies: 4, availableCopies: 0 },
  { title: 'Walden', author: 'Henry David Thoreau', isbn: '978-0140390445', genreSlug: 'non-fiction-philosophy', totalCopies: 3, availableCopies: 3 },
  { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', isbn: '978-0062316097', genreSlug: 'non-fiction-philosophy', totalCopies: 5, availableCopies: 4 },
  { title: 'Self-Reliance and Other Essays', author: 'Ralph Waldo Emerson', isbn: '978-0486277905', genreSlug: 'non-fiction-philosophy', totalCopies: 2, availableCopies: 2 },
  { title: 'The Art of War', author: 'Sun Tzu', isbn: '978-1590302255', genreSlug: 'non-fiction-philosophy', totalCopies: 4, availableCopies: 4 },
];

const REVIEW_COMMENTS = [
  'Compelling storytelling with unforgettable characters and rich historical context.',
  'Thought-provoking from start to finish. I kept reflecting on the themes days later.',
  'Well-paced and deeply moving. Definitely worth borrowing from the collection.',
  'A timeless classic that remains remarkably relevant to modern readers.',
  'Sharp prose and strong atmosphere, though the middle chapters move deliberately.',
  'Gripping narrative voice and vivid sense of place throughout every chapter.',
  'Challenging in places, yet deeply rewarding once the main themes come together.',
  'An essential read. The library copy is in great condition and easy to follow.',
  'Masterfully constructed plot with memorable dialogue and subtle social commentary.',
  'Engaging perspective and strong emotional resonance. Highly recommended.',
  'Dense with ideas and rich symbolism; best read slowly with notes.',
  'Balanced, insightful, and beautifully written. One of my favorite reads this year.',
];

const UNREVIEWED_ISBNS = new Set([
  '978-0140061406',
  '978-0141182803',
  '978-0802133632',
  '978-0679724773',
  '978-0679722649',
  '978-0486277905',
]);

function buildWeekdayDatesFromFeb2026ToNow(): Date[] {
  const start = new Date('2026-02-02T09:00:00.000Z');
  const end = new Date();
  const weekdays: Date[] = [];

  const cursor = new Date(start);
  while (cursor <= end) {
    const dayOfWeek = cursor.getUTCDay();
    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      weekdays.push(new Date(cursor));
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return weekdays.length > 0 ? weekdays : [end];
}

async function main(): Promise<void> {
  const librarianPasswordHash = await bcrypt.hash('Librarian@2026', 10);
  const patronPasswordHash = await bcrypt.hash('Patron@2026', 10);

  // 1. Upsert Librarian, Demo Patron, and 12 Additional Patrons (always refresh passwordHash)
  const userRows = [
    {
      name: 'Chief Librarian',
      email: 'librarian@library.org',
      passwordHash: librarianPasswordHash,
      role: Role.LIBRARIAN,
    },
    {
      name: 'Demo Patron',
      email: 'patron@library.org',
      passwordHash: patronPasswordHash,
      role: Role.PATRON,
    },
    ...PATRON_NAMES.map((name, index) => ({
      name,
      email: `patron${index + 1}@library.org`,
      passwordHash: patronPasswordHash,
      role: Role.PATRON,
    })),
  ];

  for (const row of userRows) {
    await prisma.user.upsert({
      where: { email: row.email },
      update: {
        name: row.name,
        passwordHash: row.passwordHash,
        role: row.role,
      },
      create: row,
    });
  }

  // 2. Upsert Genres
  for (const genre of GENRES) {
    await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: { name: genre.name },
      create: genre,
    });
  }

  const genres = await prisma.genre.findMany();
  const genreIdBySlug = new Map(genres.map((g) => [g.slug, g.id]));

  // 3. Upsert Books
  for (const book of BOOKS) {
    const genreId = genreIdBySlug.get(book.genreSlug);
    if (!genreId) {
      throw new Error(`Missing genre for slug: ${book.genreSlug}`);
    }
    const cleanIsbn = book.isbn.replace(/-/g, '');
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        genreId,
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        coverImage: `https://covers.openlibrary.org/b/isbn/${cleanIsbn}-M.jpg`,
        totalCopies: book.totalCopies,
        availableCopies: book.availableCopies,
        genreId,
      },
    });
  }

  // 4. Upsert All 6 Study Spaces
  for (const space of SPACES) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: {
        capacity: space.capacity,
        description: space.description,
      },
      create: space,
    });
  }

  // 5. Seed Reviews with Weekday Dates from Feb 2026 to Present
  const patrons = await prisma.user.findMany({
    where: { role: Role.PATRON },
    orderBy: { id: 'asc' },
  });
  const seededBooks = await prisma.book.findMany({
    orderBy: { id: 'asc' },
  });

  if (patrons.length > 0 && seededBooks.length > 0) {
    const weekdayDates = buildWeekdayDatesFromFeb2026ToNow();
    let dateCursor = 0;

    const reviewRows: Array<{
      bookId: number;
      userId: number;
      rating: number;
      comment: string;
      createdAt: Date;
    }> = [];

    seededBooks.forEach((book, bookIndex) => {
      if (UNREVIEWED_ISBNS.has(book.isbn)) {
        return;
      }

      const reviewCount = Math.min(
        patrons.length,
        3 + ((bookIndex * 3 + 5) % 10),
      );

      for (let i = 0; i < reviewCount; i += 1) {
        const patron = patrons[(bookIndex + i) % patrons.length];
        const ratingPattern = [5, 4, 5, 4, 3, 5, 4, 2, 5, 4, 3, 5];
        const rating = ratingPattern[(bookIndex + i) % ratingPattern.length];
        const comment =
          REVIEW_COMMENTS[(bookIndex + i) % REVIEW_COMMENTS.length];
        const createdAt = weekdayDates[dateCursor % weekdayDates.length];
        dateCursor += 1;

        reviewRows.push({
          bookId: book.id,
          userId: patron.id,
          rating,
          comment,
          createdAt,
        });
      }
    });

    await prisma.review.deleteMany({});
    await prisma.review.createMany({
      data: reviewRows,
      skipDuplicates: true,
    });
  }

  const totalSpaces = await prisma.space.count();
  console.log(
    `Seed complete: ${userRows.length} users, ${GENRES.length} genres, ${BOOKS.length} books, ${totalSpaces} spaces.`,
  );
}

main()
  .catch((error) => {
    console.error('Failed to seed database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });