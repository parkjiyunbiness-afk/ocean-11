const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const BRANDS_FILE = path.join(__dirname, 'brands.json');

// 데이터 로드/저장 함수
const loadData = () => {
    try {
        return JSON.parse(fs.readFileSync(BRANDS_FILE, 'utf8'));
    } catch (err) {
        return [];
    }
};
const saveData = (data) => fs.writeFileSync(BRANDS_FILE, JSON.stringify(data, null, 2));

// 1. 메인 화면
app.get('/', (req, res) => {
    res.send('<h1>OCEAN 서버 실행 중 🌊</h1><p>수정/삭제 기능이 활성화되었습니다.</p>');
});

// 2. 모든 브랜드 조회
app.get('/api/brands', (req, res) => {
    res.json(loadData());
});

// 3. 브랜드 등록
app.post('/api/brands', (req, res) => {
    const brands = loadData();
    const newBrand = { id: Date.now(), ...req.body };
    brands.push(newBrand);
    saveData(brands);
    res.status(201).json(newBrand);
});

// 4. 브랜드 삭제 (DELETE)
app.delete('/api/brands/:id', (req, res) => {
    let brands = loadData();
    const id = parseInt(req.params.id);
    brands = brands.filter(b => b.id !== id);
    saveData(brands);
    res.json({ message: "삭제 완료" });
});

// 5. 브랜드 수정 (PUT)
app.put('/api/brands/:id', (req, res) => {
    const brands = loadData();
    const id = parseInt(req.params.id);
    const index = brands.findIndex(b => b.id === id);
    
    if (index !== -1) {
        brands[index] = { ...brands[index], ...req.body };
        saveData(brands);
        res.json(brands[index]);
    } else {
        res.status(404).json({ message: "찾을 수 없음" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});