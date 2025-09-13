const wellnessForm = document.getElementById('wellnessForm');
const tempInput = document.getElementById('tempInput');
const moodInput = document.getElementById('moodInput');
const resultDiv = document.getElementById('result');
const moodChartCtx = document.getElementById('moodChart').getContext('2d');

let wellnessData = JSON.parse(localStorage.getItem('wellnessData')) || [];

function simpleSentimentAnalysis(text) {
    const positiveWords = ['happy', 'good', 'great', 'excited', 'joy', 'love', 'well', 'energetic', 'calm', 'relaxed', 'peaceful'];
    const negativeWords = ['sad', 'bad', 'tired', 'stressed', 'anxious', 'worried', 'down', 'unwell', 'angry', 'depressed', 'nervous'];
    const positiveEmojis = ['😀', '😊', '😄', '😃', '😁', '👍', '❤️', '😍', '🎉', '🙌'];
    const negativeEmojis = ['😢', '😞', '😔', '😟', '😩', '👎', '😠', '😡', '💔', '😭'];

    let textLower = text.toLowerCase();
    let posCount = positiveWords.reduce((count, word) => count + (textLower.includes(word) ? 1 : 0), 0);
    let negCount = negativeWords.reduce((count, word) => count + (textLower.includes(word) ? 1 : 0), 0);

    // Count emojis
    posCount += positiveEmojis.reduce((count, emoji) => count + (text.includes(emoji) ? 1 : 0), 0);
    negCount += negativeEmojis.reduce((count, emoji) => count + (text.includes(emoji) ? 1 : 0), 0);

    if (posCount > negCount) return 1;
    if (negCount > posCount) return -1;
    return 0;
}

function getRecommendation(sentiment) {
    if (sentiment === 1) {
        return "Keep up the positive mindset! Consider sharing your happiness with friends or journaling.";
    } else if (sentiment === -1) {
        return "Try some relaxation techniques like deep breathing or mindfulness. Reach out to a friend or counselor if needed.";
    } else {
        return "Maintain balance by taking breaks and practicing self-care.";
    }
}

function updateChart() {
    const labels = wellnessData.map(entry => entry.date);
    const data = wellnessData.map(entry => entry.sentiment);

    if (window.moodChartInstance) {
        window.moodChartInstance.data.labels = labels;
        window.moodChartInstance.data.datasets[0].data = data;
        window.moodChartInstance.update();
    } else {
        window.moodChartInstance = new Chart(moodChartCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Mood Sentiment Over Time',
                    data: data,
                    fill: false,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    tension: 0.1,
                    pointBackgroundColor: data.map(value => {
                        if (value === 1) return 'green';
                        if (value === -1) return 'red';
                        return 'orange';
                    })
                }]
            },
            options: {
                scales: {
                    y: {
                        min: -1,
                        max: 1,
                        ticks: {
                            stepSize: 1,
                            callback: function(value) {
                                if (value === 1) return 'Positive';
                                if (value === 0) return 'Neutral';
                                if (value === -1) return 'Negative';
                                return value;
                            }
                        }
                    }
                }
            }
        });
    }
}

wellnessForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const temp = parseFloat(tempInput.value);
    const bpSystolic = parseInt(document.getElementById('bpSystolicInput').value);
    const bpDiastolic = parseInt(document.getElementById('bpDiastolicInput').value);
    const tablets = parseInt(document.getElementById('tabletsInput').value);
    const doctorRec = document.getElementById('doctorInput').value.trim();
    const days = parseInt(document.getElementById('daysInput').value);
    const restDays = parseInt(document.getElementById('restDaysInput').value) || 0;
    const moodText = moodInput.value.trim();

    if (isNaN(temp) || isNaN(bpSystolic) || isNaN(bpDiastolic) || isNaN(tablets) || isNaN(days) || !moodText) {
        resultDiv.textContent = "Please enter valid values for all required fields.";
        resultDiv.className = "neutral";
        return;
    }

    const sentiment = simpleSentimentAnalysis(moodText);
    let moodStatus = "";
    let moodClass = "";

    if (sentiment === 1) {
        moodStatus = `😊 You seem to be in a positive mood! "${moodText}"`;
        moodClass = "positive";
    } else if (sentiment === -1) {
        moodStatus = `😟 You might be feeling down. Take some rest and care! "${moodText}"`;
        moodClass = "negative";
    } else {
        moodStatus = `😐 Your mood is neutral. "${moodText}"`;
        moodClass = "neutral";
    }

    const recommendation = getRecommendation(sentiment);

    let healthStatus = "";
    if (temp > 37.5) {
        healthStatus += "⚠️ Your temperature is high. Consider seeing a doctor. ";
    } else {
        healthStatus += "✅ Your temperature appears normal. ";
    }
    if (bpSystolic > 140 || bpDiastolic > 90) {
        healthStatus += "⚠️ Your blood pressure is high. Consult a doctor.";
    } else {
        healthStatus += "✅ Your blood pressure appears normal.";
    }

    const today = new Date().toISOString().split('T')[0];
    // Save the wellness data for today, replacing if already exists
    const existingIndex = wellnessData.findIndex(entry => entry.date === today);
    if (existingIndex !== -1) {
        wellnessData[existingIndex] = { date: today, sentiment: sentiment, temperature: temp, bpSystolic: bpSystolic, bpDiastolic: bpDiastolic, tablets: tablets, doctorRec: doctorRec, days: days, restDays: restDays };
    } else {
        wellnessData.push({ date: today, sentiment: sentiment, temperature: temp, bpSystolic: bpSystolic, bpDiastolic: bpDiastolic, tablets: tablets, doctorRec: doctorRec, days: days, restDays: restDays });
    }
    localStorage.setItem('wellnessData', JSON.stringify(wellnessData));

    resultDiv.innerHTML = `<p>${healthStatus}</p><p><strong>Blood Pressure:</strong> ${bpSystolic}/${bpDiastolic} mmHg</p><p><strong>Tablets consumed today:</strong> ${tablets}</p><p><strong>Doctor recommendation:</strong> ${doctorRec || 'N/A'}</p><p><strong>Days feeling like this:</strong> ${days}</p><p><strong>Rest days required:</strong> ${restDays || 'N/A'}</p><p class="${moodClass}">${moodStatus}</p><p><strong>Recommendation:</strong> ${recommendation}</p><p style="color: #4CAF50; font-weight: bold;">Thank you for consulting us! Take care of your wellness.</p>`;

    updateChart();
    tempInput.value = "";
    document.getElementById('bpSystolicInput').value = "";
    document.getElementById('bpDiastolicInput').value = "";
    document.getElementById('tabletsInput').value = "";
    document.getElementById('doctorInput').value = "";
    document.getElementById('daysInput').value = "";
    document.getElementById('restDaysInput').value = "";
    moodInput.value = "";
});

// Initialize chart on page load
updateChart();
