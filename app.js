// app.js
const express = require('express');
const db = require('./db');

const app = express();
const PORT = 3000;

// 1) 메인 페이지: MEMBER 1행 보여주기
app.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM MEMBER LIMIT 1');
    if (rows.length === 0) {
      return res.send('<h1>포트폴리오</h1><p>MEMBER 데이터가 없습니다.</p>');
    }

    const m = rows[0];
    res.send(`
      <h1>${m.NAME} 포트폴리오</h1>
      <p>Email: ${m.Email}</p>
      <p>${m.Profile_text || ''}</p>
    `);
  } catch (err) {
    console.error(err);
    res.status(500).send('에러 발생');
  }
});

// 2) /projects: PROJECT 목록
app.get('/projects', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT Title, Description, Link, Started_at, Ended_at FROM PROJECT ORDER BY Started_at DESC'
    );

    let html = '<h1>프로젝트 목록</h1><ul>';
    for (const p of rows) {
      html += `<li>
        <strong>${p.Title}</strong><br/>
        ${p.Description || ''}<br/>
        링크: ${p.Link || ''}<br/>
        기간: ${p.Started_at || ''} ~ ${p.Ended_at || ''}
      </li><hr/>`;
    }
    html += '</ul>';

    res.send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send('에러 발생');
  }
});

// 3) /skills: MEMBER_SKILL + SKILL 조인
app.get('/skills', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.Name, s.Level
      FROM MEMBER_SKILL ms
      JOIN SKILL s ON ms.Skill_id = s.Id
      WHERE ms.Member_id = 1
      ORDER BY s.Name
    `);

    let html = '<h1>보유 기술</h1><ul>';
    for (const s of rows) {
      html += `<li>${s.Name} (${s.Level || ''})</li>`;
    }
    html += '</ul>';

    res.send(html);
  } catch (err) {
    console.error(err);
    res.status(500).send('에러 발생');
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
