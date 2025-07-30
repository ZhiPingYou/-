document.addEventListener('DOMContentLoaded', () => {
    const lotteryTypeSelect = document.getElementById('lottery-type');
    const queryTypeRadios = document.querySelectorAll('input[name="query-type"]');
    const dateRangeControls = document.getElementById('date-range-controls');
    const yearRangeControls = document.getElementById('year-range-controls');
    const normalLotteryResults = document.getElementById('normal-lottery-results');
    const superLottoResults = document.getElementById('super-lotto-results');

    const startDateInput = document.getElementById('start-date');
    const endDateInput = document.getElementById('end-date');
    const startYearInput = document.getElementById('start-year');
    const endYearInput = document.getElementById('end-year');
    const fetchDataButton = document.getElementById('fetch-data');
    const messageParagraph = document.getElementById('message');
    const topNumbersTableBody = document.querySelector('#top-numbers-table tbody');
    const bottomNumbersTableBody = document.querySelector('#bottom-numbers-table tbody');
    const totalRecordsInfo = document.getElementById('total-records-info');

    const superLottoFirstAreaTopTableBody = document.querySelector('#super-lotto-first-area-top-table tbody');
    const superLottoFirstAreaBottomTableBody = document.querySelector('#super-lotto-first-area-bottom-table tbody');
    const superLottoSecondAreaTopTableBody = document.querySelector('#super-lotto-second-area-top-table tbody');
    const superLottoSecondAreaBottomTableBody = document.querySelector('#super-lotto-second-area-bottom-table tbody');

    // 監聽查詢類型單選按鈕的變化
    queryTypeRadios.forEach(radio => {
        radio.addEventListener('change', (event) => {
            const selectedType = event.target.value;
            dateRangeControls.style.display = 'none';
            yearRangeControls.style.display = 'none';

            if (selectedType === 'date-range') {
                dateRangeControls.style.display = 'block';
            } else if (selectedType === 'year-range') {
                yearRangeControls.style.display = 'block';
            }
            // 如果是 all-history，則兩個都隱藏
        });
    });

    fetchDataButton.addEventListener('click', fetchData);

    async function fetchData() {
        messageParagraph.textContent = '';
        topNumbersTableBody.innerHTML = '';
        bottomNumbersTableBody.innerHTML = '';
        totalRecordsInfo.textContent = ''; // 清空總筆數資訊
        superLottoFirstAreaTopTableBody.innerHTML = '';
        superLottoFirstAreaBottomTableBody.innerHTML = '';
        superLottoSecondAreaTopTableBody.innerHTML = '';
        superLottoSecondAreaBottomTableBody.innerHTML = '';

        normalLotteryResults.style.display = 'none';
        superLottoResults.style.display = 'none';

        const lotteryType = lotteryTypeSelect.value;
        const selectedQueryType = document.querySelector('input[name="query-type"]:checked').value;

        if (!lotteryType) {
            messageParagraph.textContent = '請選擇彩券類型。';
            return;
        }

        let url = `http://127.0.0.1:5000/api/lottery_data?type=${lotteryType}`;

        if (selectedQueryType === 'date-range') {
            const startDate = startDateInput.value;
            const endDate = endDateInput.value;

            if (!startDate || !endDate) {
                messageParagraph.textContent = '請選擇開始日期和結束日期。';
                return;
            }

            if (new Date(startDate) > new Date(endDate)) {
                messageParagraph.textContent = '開始日期不能晚於結束日期。';
                return;
            }
            url += `&start_date=${startDate}&end_date=${endDate}`;
        } else if (selectedQueryType === 'year-range') {
            const startYear = startYearInput.value;
            const endYear = endYearInput.value;

            if (!startYear || !endYear) {
                messageParagraph.textContent = '請輸入開始年份和結束年份。';
                return;
            }

            if (parseInt(startYear) > parseInt(endYear)) {
                messageParagraph.textContent = '開始年份不能晚於結束年份。';
                return;
            }
            url += `&start_year=${startYear}&end_year=${endYear}`;
        } else if (selectedQueryType === 'all-history') {
            // 不添加任何日期或年份參數
        }

        messageParagraph.textContent = '正在獲取資料...';

        try {
            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                console.log('Received data from backend:', data);
                console.log('Is data an array?', Array.isArray(data));

                if (lotteryType === 'super_lotto') {
                    // 處理威力彩的特殊顯示
                    normalLotteryResults.style.display = 'none';
                    superLottoResults.style.display = 'grid';

                    if (data.first_area && data.second_area) {
                        messageParagraph.textContent = '';
                        totalRecordsInfo.textContent = `總計 ${data.first_area.length + data.second_area.length} 組開獎號碼的統計資料。`; // 威力彩的總筆數可能需要重新定義

                        // 渲染第一區最多次數
                        const sortedFirstAreaDesc = [...data.first_area].sort((a, b) => b.count - a.count);
                        for (let i = 0; i < Math.min(10, sortedFirstAreaDesc.length); i++) {
                            const item = sortedFirstAreaDesc[i];
                            const row = superLottoFirstAreaTopTableBody.insertRow();
                            const numberCell = row.insertCell();
                            const countCell = row.insertCell();
                            numberCell.textContent = item.number;
                            countCell.textContent = item.count;
                        }

                        // 渲染第一區最少次數
                        const sortedFirstAreaAsc = [...data.first_area].sort((a, b) => a.count - b.count);
                        for (let i = 0; i < Math.min(10, sortedFirstAreaAsc.length); i++) {
                            const item = sortedFirstAreaAsc[i];
                            const row = superLottoFirstAreaBottomTableBody.insertRow();
                            const numberCell = row.insertCell();
                            const countCell = row.insertCell();
                            numberCell.textContent = item.number;
                            countCell.textContent = item.count;
                        }

                        // 渲染第二區最多次數
                        const sortedSecondAreaDesc = [...data.second_area].sort((a, b) => b.count - a.count);
                        for (let i = 0; i < Math.min(10, sortedSecondAreaDesc.length); i++) {
                            const item = sortedSecondAreaDesc[i];
                            const row = superLottoSecondAreaTopTableBody.insertRow();
                            const numberCell = row.insertCell();
                            const countCell = row.insertCell();
                            numberCell.textContent = item.number;
                            countCell.textContent = item.count;
                        }

                        // 渲染第二區最少次數
                        const sortedSecondAreaAsc = [...data.second_area].sort((a, b) => a.count - b.count);
                        for (let i = 0; i < Math.min(10, sortedSecondAreaAsc.length); i++) {
                            const item = sortedSecondAreaAsc[i];
                            const row = superLottoSecondAreaBottomTableBody.insertRow();
                            const numberCell = row.insertCell();
                            const countCell = row.insertCell();
                            numberCell.textContent = item.number;
                            countCell.textContent = item.count;
                        }

                    } else {
                        messageParagraph.textContent = '威力彩資料格式不正確。';
                    }

                } else if (Array.isArray(data)) {
                    // 處理普通彩種的顯示
                    normalLotteryResults.style.display = 'flex';
                    superLottoResults.style.display = 'none';

                    if (data.length === 0) {
                        messageParagraph.textContent = '沒有找到符合條件的資料。';
                    } else {
                        messageParagraph.textContent = '';
                        totalRecordsInfo.textContent = `總計 ${data.length} 組開獎號碼的統計資料。`; // 更新總筆數資訊

                        // 排序並顯示出現最多次數的前10個號碼
                        const sortedByCountDesc = [...data].sort((a, b) => b.count - a.count);
                        for (let i = 0; i < Math.min(10, sortedByCountDesc.length); i++) {
                            const item = sortedByCountDesc[i];
                            const row = topNumbersTableBody.insertRow();
                            const numberCell = row.insertCell();
                            const countCell = row.insertCell();
                            numberCell.textContent = item.number;
                            countCell.textContent = item.count;
                        }

                        // 排序並顯示出現最少次數的前10個號碼
                        const sortedByCountAsc = [...data].sort((a, b) => a.count - b.count);
                        for (let i = 0; i < Math.min(10, sortedByCountAsc.length); i++) {
                            const item = sortedByCountAsc[i];
                            const row = bottomNumbersTableBody.insertRow();
                            const numberCell = row.insertCell();
                            const countCell = row.insertCell();
                            numberCell.textContent = item.number;
                            countCell.textContent = item.count;
                        }
                    }
                } else if (data.message) {
                    messageParagraph.textContent = data.message;
                } else {
                    messageParagraph.textContent = `錯誤: 未知回應格式`;
                }
            } else {
                messageParagraph.textContent = `錯誤: ${data.error || '未知錯誤'}`;
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            messageParagraph.textContent = '獲取資料失敗，請檢查後端服務是否運行。';
        }
    }
});