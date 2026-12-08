require('dotenv').config();

const cors = require('cors');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const app = express();
const port = Number(process.env.PORT || 3001);
const jwtSecret = process.env.JWT_SECRET;
const execFileAsync = promisify(execFile);

if (!jwtSecret) {
  throw new Error('JWT_SECRET is required. Copy .env.example to .env and set a random secret.');
}

const configuredServer = process.env.DB_SERVER || '.\\SQLEXPRESS';
const database = process.env.DB_NAME || 'VentiHub';

function sqlLiteral(value) {
  if (typeof value === 'string') {
    const characters = Array.from(value, character => `NCHAR(${character.codePointAt(0)})`);
    return characters.length ? `(${characters.join(' + ')})` : "N''";
  }
  if (typeof value === 'number' && Number.isSafeInteger(value)) return String(value);
  throw new TypeError('Unsupported SQL parameter value.');
}

async function queryDatabase(query, parameters = {}) {
  const statement = query.replace(/@([A-Za-z][A-Za-z0-9_]*)/g, (placeholder, name) => {
    return Object.hasOwn(parameters, name) ? sqlLiteral(parameters[name]) : placeholder;
  });
  const command = `SET NOCOUNT ON; ${statement}`;
  const { stdout } = await execFileAsync(
    process.env.SQLCMD_PATH || 'sqlcmd',
    ['-S', configuredServer, '-E', '-d', database, '-b', '-h', '-1', '-W', '-w', '65535', '-f', 'i:65001,o:65001', '-Q', command],
    { maxBuffer: 1024 * 1024 },
  );
  const output = stdout.trim();
  if (!output) return [];
  const result = JSON.parse(output);
  return Array.isArray(result) ? result : [result];
}

app.use(cors());
app.use(express.json({ limit: '10kb' }));

function createToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: '7d' });
}

function publicUser(user) {
  return { id: user.id, fullName: user.fullName, email: user.email };
}

function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please sign in again.' });
  }

  try {
    req.auth = jwt.verify(token, jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 120) {
      return res.status(400).json({ message: 'Enter a name between 2 and 120 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });
    }

    const existing = await queryDatabase(
      'SELECT TOP (1) Id AS id FROM dbo.Users WHERE Email = @email FOR JSON PATH',
      { email },
    );
    if (existing.length) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await queryDatabase(
      'INSERT INTO dbo.Users (FullName, Email, PasswordHash) VALUES (@fullName, @email, @passwordHash); SELECT TOP (1) Id AS id, FullName AS fullName, Email AS email FROM dbo.Users WHERE Email = @email FOR JSON PATH, WITHOUT_ARRAY_WRAPPER',
      { fullName, email, passwordHash },
    );

    const user = result[0];
    return res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.number === 2601 || error.number === 2627) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      return res.status(400).json({ message: 'Enter your email and password.' });
    }

    const result = await queryDatabase(
      'SELECT TOP (1) Id AS id, FullName AS fullName, Email AS email, PasswordHash AS passwordHash FROM dbo.Users WHERE Email = @email FOR JSON PATH',
      { email },
    );
    const user = result[0];
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const result = await queryDatabase(
      'SELECT TOP (1) Id AS id, FullName AS fullName, Email AS email FROM dbo.Users WHERE Id = @id FOR JSON PATH',
      { id: Number(req.auth.sub) },
    );
    if (!result[0]) {
      return res.status(401).json({ message: 'Account no longer exists.' });
    }
    return res.json({ user: publicUser(result[0]) });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error('API request failed:', error.message);
  return res.status(500).json({ message: 'Server error. Check that SQL Server is running and accessible.' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`VentiHub API listening on http://localhost:${port}`);
});
