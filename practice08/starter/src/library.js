/**
 * Облік видачі книг у бібліотеці коледжу.
 * Вимоги — у README.md, розділ «Правила бібліотеки».
 */
const LOAN_DAYS = 14;
const FINE_PER_DAY = 5;
const MAX_FINE = 100;
const MAX_ACTIVE = 3;
const RENEWAL_DAYS = 7;
const CARD_RE = /^(KP|ZV)-(\d{4})\/(\d{2})$/;

function isValidCard(card) {
  return typeof card === 'string' && CARD_RE.test(card);
}

function dueDate(issueDate, days = LOAN_DAYS) {
  const due = new Date(issueDate);
  due.setDate(due.getDate() + days);
  return due;
}

function calendarDaysBetween(start, end) {
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.floor((endUtc - startUtc) / 86_400_000);
}

function calculateFine(due, returnedAt) {
  const late = calendarDaysBetween(due, returnedAt);
  if (late <= 0) return 0;
  return Math.min(late * FINE_PER_DAY, MAX_FINE);
}

function groupByReader(loans) {
  const result = {};
  for (const loan of loans) {
    (result[loan.readerId] ||= []).push(loan);
  }
  return result;
}

function canBorrow(reader, loans) {
  const byReader = groupByReader(loans);
  const active = (byReader[reader.id] || []).filter((loan) => !loan.returnedAt);
  return Boolean(reader.active) && active.length < MAX_ACTIVE;
}

function issueBook(loans, reader, bookId, issueDate) {
  if (!isValidCard(reader.card)) {
    throw new Error("Некоректний номер читацького квитка");
  }
  if (!canBorrow(reader, loans)) {
    throw new Error("Видачу заборонено");
  }
  const loan = {
    readerId: reader.id,
    bookId,
    issuedAt: new Date(issueDate),
    due: dueDate(issueDate),
    returnedAt: null,
    renewals: 0,
  };
  loans.push(loan);
  return loan;
}

function returnBook(loan, returnedAt) {
  loan.returnedAt = new Date(returnedAt);
  return calculateFine(loan.due, returnedAt);
}

function renewLoan(loan, today) {
  if (loan.returnedAt) throw new Error("Повернену книгу не можна продовжити");
  if (calendarDaysBetween(today, loan.due) < 1) {
    throw new Error("Строк можна продовжити лише до його закінчення");
  }
  if ((loan.renewals || 0) >= 1) {
    throw new Error("Строк можна продовжити лише один раз");
  }
  loan.due = dueDate(loan.due, RENEWAL_DAYS);
  loan.renewals = (loan.renewals || 0) + 1;
  return loan;
}

module.exports = {
  LOAN_DAYS, FINE_PER_DAY, MAX_FINE, MAX_ACTIVE, RENEWAL_DAYS,
  isValidCard, dueDate, calculateFine, canBorrow, issueBook, returnBook, renewLoan,
};
