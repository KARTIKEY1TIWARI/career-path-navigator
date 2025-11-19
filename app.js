// Career Path Navigator App
class CareerPathNavigator {
    constructor() {
        this.currentSection = 'auth';
        this.userData = {};
        this.assessmentAnswers = {};
        this.selectedSkills = [];
        this.currentQuestionIndex = 0;
        this.questions = this.initializeQuestions();
        this.skills = this.initializeSkills();
        this.careerPaths = this.initializeCareerPaths();
        this.jobTrends = this.initializeJobTrends();
        this.toastTimeoutId = null;
        
        this.initializeEventListeners();
        this.tryLoadFromStorage();
        this.initializeAdvancedOptions(); // This call will now be handled within the method itself
    }

    initializeEventListeners() {
        // Auth section
        document.getElementById('start-btn').addEventListener('click', () => this.startAssessment());
        // Splash -> Loading -> Auth
        const splashBtn = document.getElementById('splash-continue-btn');
        if (splashBtn) {
            splashBtn.addEventListener('click', () => {
                this.showSection('loading');
                setTimeout(() => {
                    this.showSection('auth');
                }, 1200);
            });
        }
        
        // Assessment section
        document.getElementById('next-btn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('prev-btn').addEventListener('click', () => this.previousQuestion());
        
        // Skills section
        document.getElementById('analyze-btn').addEventListener('click', () => this.analyzeCareerPath());
        
        // Results section
        document.getElementById('restart-btn').addEventListener('click', () => this.restartApp());
        document.getElementById('download-btn').addEventListener('click', () => this.downloadReport());
        const pdfBtn = document.getElementById('download-pdf-btn');
        if (pdfBtn) {
            pdfBtn.addEventListener('click', () => this.downloadPDF());
        }

        // Advanced options section (for 9-12 grades)
        const prevCompetitionsInput = document.getElementById('previous-competitions');
        if (prevCompetitionsInput) {
            prevCompetitionsInput.addEventListener('change', (e) => {
                if (!this.userData.advancedOptions) {
                    this.userData.advancedOptions = {};
                }
                this.userData.advancedOptions.previousCompetitions = e.target.value;
                this.saveState();
                // Re-display advanced options to update recommendations based on new input
                this.displayAdvancedOptionsForHighSchool();
            });
        }
    }

    initializeQuestions() {
        return [
            // Academic Performance
            {
                category: 'academics',
                question: 'How would you rate your overall academic performance?',
                options: ['Excellent (90%+)', 'Very Good (80-89%)', 'Good (70-79%)', 'Average (60-69%)', 'Below Average (<60%)']
            },
            {
                category: 'academics',
                question: 'Which subjects do you enjoy the most?',
                options: ['Mathematics & Science', 'Languages & Literature', 'Arts & Creative', 'Social Studies', 'Computer & Technology']
            },
            {
                category: 'academics',
                question: 'How do you prefer to study?',
                options: ['Reading & Research', 'Practical Experiments', 'Group Discussions', 'Visual Learning', 'Hands-on Projects']
            },
            
            // Skills & Performance
            {
                category: 'skills',
                question: 'How would you rate your problem-solving skills?',
                options: ['Exceptional', 'Very Good', 'Good', 'Average', 'Needs Improvement']
            },
            {
                category: 'skills',
                question: 'How do you handle deadlines and pressure?',
                options: ['Thrive under pressure', 'Work well with deadlines', 'Manage stress effectively', 'Sometimes struggle', 'Find it challenging']
            },
            {
                category: 'skills',
                question: 'How would you describe your communication skills?',
                options: ['Excellent presenter', 'Good at writing', 'Effective listener', 'Average communicator', 'Shy in groups']
            },
            
            // Hobbies & Interests
            {
                category: 'hobbies',
                question: 'What type of activities do you enjoy in your free time?',
                options: ['Reading & Learning', 'Sports & Fitness', 'Creative Arts', 'Technology & Gaming', 'Social Activities']
            },
            {
                category: 'hobbies',
                question: 'How do you like to spend weekends?',
                options: ['Studying & Research', 'Outdoor Activities', 'Creative Projects', 'Technology Exploration', 'Social Gatherings']
            },
            {
                category: 'hobbies',
                question: 'What kind of books/movies interest you most?',
                options: ['Educational & Non-fiction', 'Action & Adventure', 'Creative & Artistic', 'Technology & Sci-fi', 'Drama & Relationships']
            },
            
            // Passion & Motivation
            {
                category: 'passion',
                question: 'What motivates you the most?',
                options: ['Learning new things', 'Helping others', 'Creating something new', 'Solving problems', 'Achieving recognition']
            },
            {
                category: 'passion',
                question: 'What would you like to be remembered for?',
                options: ['Making discoveries', 'Helping people', 'Creating art/technology', 'Solving big problems', 'Building something great']
            },
            {
                category: 'passion',
                question: 'How do you feel about taking risks?',
                options: ['Love calculated risks', 'Comfortable with moderate risks', 'Prefer safe choices', 'Avoid risks', 'Very risk-averse']
            },
            
            // Work Style
            {
                category: 'workstyle',
                question: 'How do you prefer to work?',
                options: ['Independently', 'In small teams', 'In large groups', 'With guidance', 'Collaboratively']
            },
            {
                category: 'workstyle',
                question: 'What environment helps you focus best?',
                options: ['Quiet & Private', 'Moderate noise', 'Background music', 'Active environment', 'Complete silence']
            },
            {
                category: 'workstyle',
                question: 'How do you approach new challenges?',
                options: ['Dive in immediately', 'Research first', 'Ask for help', 'Take time to think', 'Avoid if possible']
            },
            
            // Future Goals
            {
                category: 'goals',
                question: 'What is your primary career goal?',
                options: ['Become an expert', 'Help others', 'Create something new', 'Solve problems', 'Achieve success']
            },
            {
                category: 'goals',
                question: 'How important is work-life balance to you?',
                options: ['Very important', 'Important', 'Moderately important', 'Less important', 'Not a priority']
            },
            {
                category: 'goals',
                question: 'What type of impact do you want to make?',
                options: ['Global impact', 'Community impact', 'Individual impact', 'Industry impact', 'Personal success']
            },
            
            // Technology & Innovation
            {
                category: 'technology',
                question: 'How comfortable are you with technology?',
                options: ['Very comfortable', 'Comfortable', 'Somewhat comfortable', 'Less comfortable', 'Not comfortable']
            },
            {
                category: 'technology',
                question: 'How do you feel about learning new software/tools?',
                options: ['Love learning new tools', 'Enjoy learning', 'Comfortable learning', 'Find it challenging', 'Avoid if possible']
            },
            // Advanced options for 9-12 grades
            {
                category: 'advanced_options',
                question: 'Have you participated in any academic competitions or programs before?',
                options: ['Yes, frequently', 'Yes, a few times', 'No, but interested', 'No, not interested']
            },
            {
                category: 'advanced_options',
                question: 'Which types of competitions/programs have you participated in (select all that apply)?',
                options: ['Science Fairs', 'Math Olympiads', 'Debate/Speech Contests', 'Coding Challenges', 'Arts & Culture Festivals', 'Entrepreneurship Programs', 'Leadership Workshops', 'None of the above']
            },
            {
                category: 'advanced_options',
                question: 'What kind of benefits are you looking for from competitions/programs?',
                options: ['Scholarships/Financial Aid', 'Skill Development', 'Networking Opportunities', 'Recognition/Awards', 'College Admissions Boost', 'Internship Opportunities']
            }
        ];
    }

    initializeSkills() {
        return [
            'Problem Solving', 'Critical Thinking', 'Creativity', 'Communication', 'Leadership',
            'Teamwork', 'Time Management', 'Adaptability', 'Analytical Skills', 'Research',
            'Writing', 'Public Speaking', 'Project Management', 'Data Analysis', 'Programming',
            'Design', 'Marketing', 'Sales', 'Customer Service', 'Financial Management',
            'Strategic Planning', 'Innovation', 'Negotiation', 'Mentoring', 'Technical Skills',
            'Artistic Skills', 'Scientific Method', 'Language Skills', 'Cultural Awareness', 'Digital Literacy'
        ];
    }

    initializeCareerPaths() {
        return {
            'technology': {
                name: 'Technology & IT',
                description: 'AI/ML specialists, cybersecurity experts, and cloud architects are in high demand',
                skills: ['Programming', 'Problem Solving', 'Analytical Skills', 'Technical Skills', 'Digital Literacy'],
                roles: ['Software Developer', 'Data Scientist', 'IT Manager', 'Cybersecurity Analyst', 'System Administrator']
            },
            'healthcare': {
                name: 'Healthcare & Medicine',
                description: 'Careers in patient care, medical research, public health, and healthcare administration',
                skills: ['Communication', 'Problem Solving', 'Empathy', 'Scientific Method', 'Attention to Detail'],
                roles: ['Doctor', 'Nurse', 'Medical Researcher', 'Healthcare Administrator', 'Public Health Specialist']
            },
            'business': {
                name: 'Business & Management',
                description: 'Careers in entrepreneurship, consulting, finance, and corporate management',
                skills: ['Leadership', 'Strategic Planning', 'Financial Management', 'Communication', 'Problem Solving'],
                roles: ['Business Analyst', 'Management Consultant', 'Financial Advisor', 'Entrepreneur', 'Operations Manager']
            },
            'education': {
                name: 'Education & Training',
                description: 'Careers in teaching, curriculum development, educational technology, and training',
                skills: ['Communication', 'Patience', 'Creativity', 'Leadership', 'Subject Knowledge'],
                roles: ['Teacher', 'Curriculum Developer', 'Educational Technologist', 'Corporate Trainer', 'Academic Advisor']
            },
            'creative': {
                name: 'Creative Arts & Design',
                description: 'Careers in graphic design, content creation, marketing, and creative direction',
                skills: ['Creativity', 'Artistic Skills', 'Communication', 'Design', 'Innovation'],
                roles: ['Graphic Designer', 'Content Creator', 'Marketing Manager', 'Creative Director', 'UX Designer']
            },
            'science': {
                name: 'Science & Research',
                description: 'Careers in scientific research, laboratory work, and scientific communication',
                skills: ['Scientific Method', 'Research', 'Analytical Skills', 'Problem Solving', 'Attention to Detail'],
                roles: ['Research Scientist', 'Laboratory Technician', 'Science Writer', 'Data Analyst', 'Quality Control Specialist']
            },
            'engineering': {
                name: 'Engineering',
                description: 'Careers in various engineering disciplines, project management, and technical consulting',
                skills: ['Problem Solving', 'Technical Skills', 'Analytical Skills', 'Project Management', 'Mathematics'],
                roles: ['Civil Engineer', 'Mechanical Engineer', 'Electrical Engineer', 'Project Manager', 'Technical Consultant']
            },
            'social': {
                name: 'Social Services & Psychology',
                description: 'Careers in counseling, social work, psychology, and community development',
                skills: ['Empathy', 'Communication', 'Problem Solving', 'Cultural Awareness', 'Patience'],
                roles: ['Counselor', 'Social Worker', 'Psychologist', 'Community Developer', 'Human Resources Specialist']
            }
        };
    }

    initializeJobTrends() {
        return {
            '2024': {
                'technology': 'AI/ML specialists, cybersecurity experts, and cloud architects are in high demand',
                'healthcare': 'Telemedicine, mental health professionals, and healthcare data analysts are growing',
                'business': 'Remote work management, digital transformation consultants, and sustainability experts',
                'education': 'Online learning specialists, educational technology experts, and corporate trainers',
                'creative': 'Digital content creators, UX/UI designers, and social media marketers',
                'science': 'Data scientists, biotechnology researchers, and environmental scientists',
                'engineering': 'Renewable energy engineers, automation specialists, and sustainable infrastructure',
                'social': 'Mental health counselors, diversity and inclusion specialists, and community health workers'
            }
        };
    }

    startAssessment() {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const qualification = document.getElementById('qualification').value;

        const nameEl = document.getElementById('name');
        const emailEl = document.getElementById('email');
        const qualEl = document.getElementById('qualification');
        [nameEl, emailEl, qualEl].forEach(el => el.classList.remove('invalid'));

        if (!name || !email || !qualification) {
            if (!name) nameEl.classList.add('invalid');
            if (!email) emailEl.classList.add('invalid');
            if (!qualification) qualEl.classList.add('invalid');
            this.showToast('Please complete all fields to continue', 'error');
            return;
        }

        this.userData = { name, email, qualification, advancedOptions: {} };
        this.showSection('assessment');
        this.displayQuestion();
        this.saveState();
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        document.getElementById(`${sectionName}-section`).classList.add('active');
        this.currentSection = sectionName;

        // Update progress bar if in assessment
        if (sectionName === 'assessment') {
            this.updateProgressBar();
        }
        this.saveState();
    }

    displayQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        const questionTitle = document.getElementById('question-title');
        const questionText = document.getElementById('question-text');
        const optionsContainer = document.getElementById('question-options');

        questionTitle.textContent = `Question ${this.currentQuestionIndex + 1} of ${this.questions.length}`;
        questionText.textContent = question.question;

        // Clear previous options
        optionsContainer.innerHTML = '';

        // Create option elements
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.textContent = option;
            optionElement.setAttribute('tabindex', '0');
            optionElement.setAttribute('role', 'button');
            
            // Check if this option was previously selected
            if (this.assessmentAnswers[this.currentQuestionIndex] === index) {
                optionElement.classList.add('selected');
            }

            optionElement.addEventListener('click', (e) => this.selectOption(index, e));
            optionElement.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.selectOption(index, { currentTarget: optionElement });
                }
            });
            optionsContainer.appendChild(optionElement);
        });

        // Update navigation buttons
        this.updateNavigationButtons();
        this.updateProgressBar();
    }

    selectOption(optionIndex, e) {
        // Remove previous selection
        document.querySelectorAll('.option').forEach(option => {
            option.classList.remove('selected');
        });

        // Select new option
        e.currentTarget.classList.add('selected');
        this.assessmentAnswers[this.currentQuestionIndex] = optionIndex;

        // Enable next button
        document.getElementById('next-btn').disabled = false;
        this.saveState();
    }

    nextQuestion() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            this.displayQuestion();
        } else {
            this.showSkillsSection();
        }
        this.saveState();
    }

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.displayQuestion();
        }
    }

    updateNavigationButtons() {
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');

        prevBtn.disabled = this.currentQuestionIndex === 0;
        nextBtn.disabled = !this.assessmentAnswers.hasOwnProperty(this.currentQuestionIndex);
    }

    updateProgressBar() {
        const progress = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
        document.querySelector('.progress-fill').style.width = `${progress}%`;
        const label = document.querySelector('.progress-label');
        if (label) label.textContent = `${Math.round(progress)}%`;
    }

    showSkillsSection() {
        this.showSection('skills');
        this.populateSkillsGrid();
    }

    populateSkillsGrid() {
        const skillsGrid = document.getElementById('skills-grid');
        skillsGrid.innerHTML = '';

        this.skills.forEach(skill => {
            const skillElement = document.createElement('div');
            skillElement.className = 'skill-item';
            skillElement.textContent = skill;
            skillElement.setAttribute('tabindex', '0');
            skillElement.setAttribute('role', 'button');
            
            skillElement.addEventListener('click', () => this.toggleSkill(skill, skillElement));
            skillElement.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleSkill(skill, skillElement);
                }
            });
            skillsGrid.appendChild(skillElement);
        });
    }

    toggleSkill(skill, element) {
        if (this.selectedSkills.includes(skill)) {
            // Remove skill
            this.selectedSkills = this.selectedSkills.filter(s => s !== skill);
            element.classList.remove('selected');
        } else if (this.selectedSkills.length < 5) {
            // Add skill
            this.selectedSkills.push(skill);
            element.classList.add('selected');
        } else {
            this.showToast('You can only select up to 5 skills', 'error');
            return;
        }

        this.updateSelectedSkillsDisplay();
        this.updateAnalyzeButton();
        this.saveState();
    }

    updateSelectedSkillsDisplay() {
        const selectedList = document.getElementById('selected-skills-list');
        const selectedCount = document.getElementById('selected-count');
        
        selectedCount.textContent = this.selectedSkills.length;
        
        selectedList.innerHTML = '';
        this.selectedSkills.forEach(skill => {
            const tag = document.createElement('span');
            tag.className = 'selected-skill-tag';
            tag.textContent = skill;
            selectedList.appendChild(tag);
        });
    }

    updateAnalyzeButton() {
        const analyzeBtn = document.getElementById('analyze-btn');
        analyzeBtn.disabled = this.selectedSkills.length < 5;
    }

    analyzeCareerPath() {
        const analyzeBtn = document.getElementById('analyze-btn');
        const originalHTML = analyzeBtn.innerHTML;
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = `<span class="loading"></span> Analyzing...`;

        setTimeout(() => {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = originalHTML;
            this.showSection('results');
            this.displayResults();
            this.showToast('Analysis complete', 'success');
        }, 700);
    }

    displayResults() {
        // Update user info
        document.getElementById('user-name').textContent = this.userData.name;
        document.getElementById('user-qualification').textContent = this.getQualificationDisplayName(this.userData.qualification);

        // Analyze assessment and generate recommendations
        const analysis = this.analyzeAssessment();
        const careerRecommendations = this.generateCareerRecommendations(analysis);
        
        // Display primary career path
        this.displayPrimaryCareer(careerRecommendations.primary);
        
        // Display alternative careers
        this.displayAlternativeCareers(careerRecommendations.alternatives);
        
        // Display qualification-specific recommendations
        this.displayQualificationSpecificRecommendations();
        
        // Display job trends
        this.displayJobTrends();
    }

    analyzeAssessment() {
        const analysis = {
            academics: 0,
            skills: 0,
            hobbies: 0,
            passion: 0,
            workstyle: 0,
            goals: 0,
            technology: 0
        };

        // Calculate scores for each category
        this.questions.forEach((question, index) => {
            if (this.assessmentAnswers.hasOwnProperty(index)) {
                const answer = this.assessmentAnswers[index];
                const score = 5 - answer; // Higher index = lower score
                analysis[question.category] += score;
            }
        });

        // Normalize scores
        Object.keys(analysis).forEach(key => {
            const questionCount = this.questions.filter(q => q.category === key).length;
            analysis[key] = questionCount > 0 ? analysis[key] / questionCount : 0;
        });

        return analysis;
    }

    generateCareerRecommendations(analysis) {
        // Base weights using only measured categories
        const baseScores = {
            technology: analysis.technology * 2.0 + analysis.skills * 1.2 + analysis.academics * 0.8 + analysis.goals * 0.5,
            healthcare: analysis.passion * 1.3 + analysis.academics * 1.0 + analysis.skills * 0.7 + analysis.workstyle * 0.5,
            business: analysis.goals * 1.3 + analysis.skills * 1.0 + analysis.workstyle * 1.0 + analysis.academics * 0.5,
            education: analysis.passion * 1.2 + analysis.skills * 0.8 + analysis.workstyle * 0.6 + analysis.academics * 0.6,
            creative: analysis.hobbies * 1.5 + analysis.passion * 1.0 + analysis.skills * 0.5 + analysis.technology * 0.3,
            science: analysis.academics * 1.5 + analysis.skills * 0.8 + analysis.technology * 0.5 + analysis.goals * 0.5,
            engineering: analysis.academics * 1.4 + analysis.technology * 1.0 + analysis.skills * 0.8 + analysis.goals * 0.5,
            social: analysis.passion * 1.2 + analysis.workstyle * 1.0 + analysis.skills * 0.6 + analysis.hobbies * 0.4
        };

        // Subject preference boost (question index 1)
        const subjectPref = this.assessmentAnswers[1];
        if (subjectPref === 0) { // Mathematics & Science
            baseScores.technology += 1.0; baseScores.engineering += 1.0; baseScores.science += 1.0;
        } else if (subjectPref === 1) { // Languages & Literature
            baseScores.education += 1.0; baseScores.social += 0.8; baseScores.business += 0.5;
        } else if (subjectPref === 2) { // Arts & Creative
            baseScores.creative += 1.3;
        } else if (subjectPref === 3) { // Social Studies
            baseScores.business += 0.8; baseScores.social += 0.8;
        } else if (subjectPref === 4) { // Computer & Technology
            baseScores.technology += 1.2; baseScores.engineering += 0.8;
        }

        // Study style boost (question index 2)
        const studyPref = this.assessmentAnswers[2];
        if (studyPref === 0) { // Reading & Research
            baseScores.science += 0.8; baseScores.education += 0.6;
        } else if (studyPref === 1) { // Practical Experiments
            baseScores.engineering += 0.9; baseScores.science += 0.5;
        } else if (studyPref === 2) { // Group Discussions
            baseScores.business += 0.7; baseScores.social += 0.7; baseScores.education += 0.4;
        } else if (studyPref === 3) { // Visual Learning
            baseScores.creative += 0.8;
        } else if (studyPref === 4) { // Hands-on Projects
            baseScores.technology += 0.7; baseScores.engineering += 0.9;
        }

        // Skills matching boost (intersection count x weight)
        const careerScores = {};
        Object.keys(this.careerPaths).forEach(key => {
            const career = this.careerPaths[key];
            const matchCount = career.skills.filter(skill =>
                this.selectedSkills.some(selected => selected.toLowerCase() === skill.toLowerCase())
            ).length;
            // Stronger influence from skills
            const skillsWeight = matchCount * 3;
            careerScores[key] = (baseScores[key] || 0) + skillsWeight;
        });

        // Additional tie-breaker boosts based on specific top skills
        const has = (name) => this.selectedSkills.some(s => s.toLowerCase() === name.toLowerCase());
        if (has('Programming') || has('Digital Literacy')) careerScores.technology += 0.8;
        if (has('Design') || has('Creativity') || has('Artistic Skills')) careerScores.creative += 0.8;
        if (has('Research') || has('Analytical Skills')) careerScores.science += 0.6;
        if (has('Leadership') || has('Strategic Planning')) careerScores.business += 0.6;
        if (has('Communication') || has('Mentoring')) { careerScores.education += 0.5; careerScores.social += 0.5; }

        // Sort careers by score
        const sortedCareers = Object.entries(careerScores)
            .sort(([,a], [,b]) => b - a)
            .map(([key]) => key);

        return {
            primary: this.careerPaths[sortedCareers[0]],
            alternatives: sortedCareers.slice(1, 4).map(key => this.careerPaths[key])
        };
    }

    displayPrimaryCareer(career) {
        const primaryCareerDiv = document.getElementById('primary-career');
        primaryCareerDiv.innerHTML = `
            <div class="career-path">
                <h4>${career.name}</h4>
                <p>${career.description}</p>
                <p><strong>Key Skills:</strong> ${career.skills.join(', ')}</p>
                <p><strong>Potential Roles:</strong> ${career.roles.join(', ')}</p>
            </div>
        `;
    }

    displayAlternativeCareers(careers) {
        const alternativesDiv = document.getElementById('alternative-careers');
        alternativesDiv.innerHTML = '';
        
        careers.forEach(career => {
            const careerDiv = document.createElement('div');
            careerDiv.className = 'career-path';
            careerDiv.innerHTML = `
                <h4>${career.name}</h4>
                <p>${career.description}</p>
                <p><strong>Key Skills:</strong> ${career.skills.join(', ')}</p>
            `;
            alternativesDiv.appendChild(careerDiv);
        });
    }

    displayQualificationSpecificRecommendations() {
        const qualification = this.userData.qualification;
        
        const advancedOptionsSection = document.getElementById('advanced-options-9-12');
        if (advancedOptionsSection) {
            advancedOptionsSection.classList.remove('active'); // Hide by default
        }

        if (['9th', '10th'].includes(qualification)) {
            this.displayStreamRecommendations();
        } else if (['11th', '12th'].includes(qualification)) {
            this.displayDegreeRecommendations();
            if (advancedOptionsSection) {
                advancedOptionsSection.classList.add('active'); // Show for 11th/12th
            }
            this.displayAdvancedOptionsForHighSchool();
        } else {
            this.displaySkillsRecommendations();
        }
    }

    displayStreamRecommendations() {
        const streamDiv = document.getElementById('stream-recommendation');
        streamDiv.innerHTML = `
            <h3>Best Stream Recommendations</h3>
            <div class="career-path">
                <h4>Science Stream</h4>
                <p>Ideal for careers in Engineering, Medicine, Research, and Technology</p>
                <p><strong>Subjects:</strong> Physics, Chemistry, Mathematics, Biology</p>
            </div>
            <div class="career-path">
                <h4>Commerce Stream</h4>
                <p>Perfect for Business, Finance, Economics, and Management careers</p>
                <p><strong>Subjects:</strong> Accountancy, Business Studies, Economics, Mathematics</p>
            </div>
            <div class="career-path">
                <h4>Arts/Humanities Stream</h4>
                <p>Great for Creative Arts, Literature, Social Sciences, and Law</p>
                <p><strong>Subjects:</strong> History, Geography, Literature, Political Science</p>
            </div>
        `;
    }

    displayDegreeRecommendations() {
        const degreeDiv = document.getElementById('stream-recommendation');
        degreeDiv.innerHTML = `
            <h3>Best Degree Recommendations</h3>
            <div class="career-path">
                <h4>Engineering Degrees</h4>
                <p>Computer Science, Mechanical, Electrical, Civil Engineering</p>
                <p><strong>Duration:</strong> 4 years</p>
            </div>
            <div class="career-path">
                <h4>Medical Degrees</h4>
                <p>MBBS, BDS, BAMS, BHMS for healthcare careers</p>
                <p><strong>Duration:</strong> 5-6 years</p>
            </div>
            <div class="career-path">
                <h4>Business Degrees</h4>
                <p>BBA, B.Com, Economics for business and management</p>
                <p><strong>Duration:</strong> 3-4 years</p>
            </div>
        `;
    }

    displaySkillsRecommendations() {
        const skillsDiv = document.getElementById('skills-recommendation');
        skillsDiv.innerHTML = `
            <h3>Advanced Skills Development</h3>
            <div class="career-path">
                <h4>Technical Skills</h4>
                <p>Advanced programming, data analysis, AI/ML, cloud computing</p>
            </div>
            <div class="career-path">
                <h4>Leadership Skills</h4>
                <p>Strategic thinking, team management, decision making, innovation</p>
            </div>
            <div class="career-path">
                <h4>Industry-Specific Skills</h4>
                <p>Domain expertise, industry certifications, specialized knowledge</p>
            </div>
        `;
    }

    displayAdvancedOptionsForHighSchool() {
        const qualification = this.userData.qualification;
        const prevCompetitionsInput = document.getElementById('previous-competitions');
        const previousCompetitions = prevCompetitionsInput ? prevCompetitionsInput.value : '';

        // Save the previous competitions to userData
        if (this.userData.advancedOptions) {
            this.userData.advancedOptions.previousCompetitions = previousCompetitions;
        }

        const competitionsProgramsList = document.getElementById('competitions-programs-list');
        const scholarshipList = document.getElementById('scholarship-list');
        const skillsToAcquireList = document.getElementById('skills-to-acquire-list');

        competitionsProgramsList.innerHTML = '';
        scholarshipList.innerHTML = '';
        skillsToAcquireList.innerHTML = '';

        // Filter competitions and programs based on qualification
        const filteredCompetitions = this.competitions.filter(comp => 
            comp.gradeLevels.includes(parseInt(qualification))
        );

        const filteredPrograms = this.programs.filter(prog => 
            prog.gradeLevels.includes(parseInt(qualification))
        );

        // Display Recommended Competitions & Programs
        let competitionsProgramsHTML = '<h4>Recommended Competitions & Programs</h4>';
        if (filteredCompetitions.length > 0 || filteredPrograms.length > 0) {
            competitionsProgramsHTML += '<ul>';
            filteredCompetitions.forEach(comp => {
                competitionsProgramsHTML += `
                    <li>
                        <strong>${comp.name}:</strong> ${comp.description}
                        (Skills: ${comp.skills.join(', ')}, Benefits: ${comp.benefits.join(', ')})
                    </li>
                `;
            });
            filteredPrograms.forEach(prog => {
                competitionsProgramsHTML += `
                    <li>
                        <strong>${prog.name}:</strong> ${prog.description}
                        (Skills: ${prog.skills.join(', ')}, Benefits: ${prog.benefits.join(', ')})
                    </li>
                `;
            });
            competitionsProgramsHTML += '</ul>';
        } else {
            competitionsProgramsHTML += '<p>No specific competitions or programs recommended at this time.</p>';
        }
        competitionsProgramsList.innerHTML = competitionsProgramsHTML;

        // Filter scholarships based on qualification (assuming scholarships are mostly for 12th grade for now)
        const filteredScholarships = this.scholarships.filter(sch => 
            sch.gradeLevels.includes(parseInt(qualification))
        );

        // Display Scholarship Opportunities
        let scholarshipHTML = '<h4>Scholarship Opportunities</h4>';
        if (filteredScholarships.length > 0) {
            scholarshipHTML += '<ul>';
            filteredScholarships.forEach(sch => {
                scholarshipHTML += `
                    <li>
                        <strong>${sch.name}:</strong> ${sch.description}
                        (Criteria: ${sch.criteria.join(', ')}, Benefits: ${sch.benefits.join(', ')})
                    </li>
                `;
            });
            scholarshipHTML += '</ul>';
        } else {
            scholarshipHTML += '<p>No specific scholarships recommended at this time.</p>';
        }
        scholarshipList.innerHTML = scholarshipHTML;

        // Display Skills to Acquire (based on primary career path)
        const analysis = this.analyzeAssessment();
        const careerRecommendations = this.generateCareerRecommendations(analysis);
        const primaryCareerSkills = careerRecommendations.primary ? careerRecommendations.primary.skills : [];

        let skillsToAcquireHTML = '<h4>Skills to Acquire</h4>';
        if (primaryCareerSkills.length > 0) {
            skillsToAcquireHTML += '<ul>';
            primaryCareerSkills.forEach(skill => {
                skillsToAcquireHTML += `<li>${skill}</li>`;
            });
            skillsToAcquireHTML += '</ul>';
        } else {
            skillsToAcquireHTML += '<p>No specific skills recommended at this time.</p>';
        }
        skillsToAcquireList.innerHTML = skillsToAcquireHTML;

        this.saveState();
    }

    displayJobTrends() {
        const trendsDiv = document.getElementById('trends-content');
        const currentYear = '2024';
        const trends = this.jobTrends[currentYear];
        
        let trendsHTML = '';
        Object.entries(trends).forEach(([category, trend]) => {
            trendsHTML += `
                <div class="career-path">
                    <h4>${this.careerPaths[category]?.name || category}</h4>
                    <p>${trend}</p>
                </div>
            `;
        });
        
        trendsDiv.innerHTML = trendsHTML;
    }

    getQualificationDisplayName(qualification) {
        const names = {
            '9th': '9th Grade',
            '10th': '10th Grade',
            '11th': '11th Grade',
            '12th': '12th Grade',
            'bachelor': 'Bachelor\'s Degree',
            'master': 'Master\'s Degree',
            'phd': 'PhD/Doctorate'
        };
        return names[qualification] || qualification;
    }

    restartApp() {
        this.currentSection = 'auth';
        this.userData = {};
        this.assessmentAnswers = {};
        this.selectedSkills = [];
        this.currentQuestionIndex = 0;
        
        // Reset form
        document.getElementById('name').value = '';
        document.getElementById('email').value = '';
        document.getElementById('qualification').value = '';
        
        this.showSection('auth');
        localStorage.removeItem('cpnState');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    downloadReport() {
        const report = this.generateReport();
        const blob = new Blob([report], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `career-path-report-${this.userData.name}.txt`;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    downloadPDF() {
        const { jsPDF } = window.jspdf || {};
        if (!jsPDF) {
            this.showToast('PDF library failed to load. Please check your connection.', 'error');
            return;
        }
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 40;
        let y = margin;

        const addLine = (text, options = {}) => {
            const { bold = false, size = 12, gap = 14 } = options;
            doc.setFont('helvetica', bold ? 'bold' : 'normal');
            doc.setFontSize(size);
            const lines = doc.splitTextToSize(text, pageWidth - margin * 2);
            doc.text(lines, margin, y);
            y += lines.length * gap;
        };

        // Header
        addLine('CAREER PATH NAVIGATOR - PERSONAL REPORT', { bold: true, size: 16, gap: 18 });
        addLine(`Name: ${this.userData.name}`);
        addLine(`Email: ${this.userData.email}`);
        addLine(`Qualification: ${this.getQualificationDisplayName(this.userData.qualification)}`);
        addLine(`Assessment Date: ${new Date().toLocaleDateString()}`);
        y += 6;

        // Selected skills
        addLine('Selected Skills:', { bold: true });
        addLine(this.selectedSkills.length ? `- ${this.selectedSkills.join('\n- ')}` : 'None');
        y += 6;

        const analysis = this.analyzeAssessment();
        const rec = this.generateCareerRecommendations(analysis);

        // Primary
        addLine('Primary Career Path', { bold: true, size: 14, gap: 18 });
        addLine(rec.primary.name, { bold: true });
        addLine(rec.primary.description);
        addLine(`Key Skills: ${rec.primary.skills.join(', ')}`);
        addLine(`Potential Roles: ${rec.primary.roles.join(', ')}`);
        y += 6;

        // Alternatives
        addLine('Alternative Career Paths', { bold: true, size: 14, gap: 18 });
        rec.alternatives.forEach((c) => {
            addLine(`- ${c.name}: ${c.description}`);
        });

        doc.save(`career-path-report-${this.userData.name}.pdf`);
    }

    generateReport() {
        const analysis = this.analyzeAssessment();
        const careerRecommendations = this.generateCareerRecommendations(analysis);
        
        let report = `CAREER PATH NAVIGATOR - PERSONAL REPORT\n`;
        report += `==========================================\n\n`;
        report += `Name: ${this.userData.name}\n`;
        report += `Email: ${this.userData.email}\n`;
        report += `Qualification: ${this.getQualificationDisplayName(this.userData.qualification)}\n`;
        report += `Assessment Date: ${new Date().toLocaleDateString()}\n\n`;
        
        report += `SELECTED SKILLS:\n`;
        report += `- ${this.selectedSkills.join('\n- ')}\n\n`;
        
        report += `PRIMARY CAREER PATH:\n`;
        report += `${careerRecommendations.primary.name}\n`;
        report += `${careerRecommendations.primary.description}\n`;
        report += `Key Skills: ${careerRecommendations.primary.skills.join(', ')}\n`;
        report += `Potential Roles: ${careerRecommendations.primary.roles.join(', ')}\n\n`;
        
        report += `ALTERNATIVE CAREER PATHS:\n`;
        careerRecommendations.alternatives.forEach(career => {
            report += `- ${career.name}: ${career.description}\n`;
        });
        
        return report;
    }

}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const app = new CareerPathNavigator();
    // If there's no saved state, start at splash; otherwise keep restored section
    const hasState = !!localStorage.getItem('cpnState');
    if (!hasState) {
        app.showSection('splash');
    }
});

// --- Utility & Persistence Methods ---
CareerPathNavigator.prototype.showToast = function(message, type = 'info', duration = 2000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    if (this.toastTimeoutId) clearTimeout(this.toastTimeoutId);
    this.toastTimeoutId = setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
};

CareerPathNavigator.prototype.saveState = function() {
    try {
        const state = {
            userData: this.userData,
            assessmentAnswers: this.assessmentAnswers,
            selectedSkills: this.selectedSkills,
            currentQuestionIndex: this.currentQuestionIndex,
            currentSection: this.currentSection,
            advancedOptions: this.userData.advancedOptions || {}
        };
        localStorage.setItem('cpnState', JSON.stringify(state));
    } catch (e) {
        // Fail silently
    }
};

CareerPathNavigator.prototype.tryLoadFromStorage = function() {
    try {
        const raw = localStorage.getItem('cpnState');
        if (!raw) return;
        const state = JSON.parse(raw);
        this.userData = state.userData || {};
        this.assessmentAnswers = state.assessmentAnswers || {};
        this.selectedSkills = state.selectedSkills || [];
        this.currentQuestionIndex = state.currentQuestionIndex || 0;
        const section = state.currentSection || 'auth';
        this.userData.advancedOptions = state.advancedOptions || {};

        this.showSection(section);
        if (section === 'assessment') {
            this.displayQuestion();
        } else if (section === 'skills') {
            this.populateSkillsGrid();
            this.updateSelectedSkillsDisplay();
            this.updateAnalyzeButton();
        } else if (section === 'results') {
            this.displayResults();
        }
    } catch (e) {
        // Ignore corrupted state
        localStorage.removeItem('cpnState');
    }
};

CareerPathNavigator.prototype.initializeAdvancedOptions = function() {
    this.competitions = [
        {
            name: 'Science Fair',
            description: 'Showcase your scientific research and innovation.',
            skills: ['Scientific Method', 'Research', 'Analytical Skills', 'Public Speaking'],
            benefits: ['Scholarships', 'Awards', 'Skill Development', 'Networking'],
            gradeLevels: [9, 10, 11, 12]
        },
        {
            name: 'Math Olympiad',
            description: 'Challenge your problem-solving abilities in mathematics.',
            skills: ['Problem Solving', 'Critical Thinking', 'Analytical Skills', 'Mathematics'],
            benefits: ['Scholarships', 'Awards', 'Skill Development', 'College Admissions'],
            gradeLevels: [9, 10, 11, 12]
        },
        {
            name: 'Debate & Speech Contest',
            description: 'Improve your public speaking, argumentation, and critical thinking.',
            skills: ['Communication', 'Critical Thinking', 'Public Speaking', 'Research'],
            benefits: ['Scholarships', 'Awards', 'Skill Development', 'College Admissions', 'Networking'],
            gradeLevels: [9, 10, 11, 12]
        },
        {
            name: 'Coding Challenge',
            description: 'Test your programming skills and logical thinking.',
            skills: ['Programming', 'Problem Solving', 'Analytical Skills', 'Technical Skills'],
            benefits: ['Scholarships', 'Internships', 'Skill Development', 'Networking', 'Awards'],
            gradeLevels: [9, 10, 11, 12]
        },
        {
            name: 'Arts & Culture Festival',
            description: 'Express your creativity in various art forms.',
            skills: ['Creativity', 'Artistic Skills', 'Cultural Awareness', 'Performance'],
            benefits: ['Awards', 'Skill Development', 'Recognition', 'Networking'],
            gradeLevels: [9, 10, 11, 12]
        },
        {
            name: 'Entrepreneurship Program',
            description: 'Develop business ideas and learn about entrepreneurship.',
            skills: ['Strategic Planning', 'Innovation', 'Leadership', 'Business Acumen', 'Problem Solving'],
            benefits: ['Seed Funding', 'Mentorship', 'Skill Development', 'Networking'],
            gradeLevels: [10, 11, 12]
        },
        {
            name: 'Leadership Workshop',
            description: 'Enhance your leadership and teamwork skills.',
            skills: ['Leadership', 'Teamwork', 'Communication', 'Problem Solving', 'Decision Making'],
            benefits: ['Skill Development', 'Networking', 'Mentorship', 'Certificates'],
            gradeLevels: [10, 11, 12]
        }
    ];

    this.programs = [
        {
            name: 'Summer Research Internship',
            description: 'Gain hands-on research experience in a scientific field.',
            skills: ['Research', 'Scientific Method', 'Analytical Skills', 'Technical Skills'],
            benefits: ['Internship Experience', 'Mentorship', 'College Admissions', 'Skill Development'],
            gradeLevels: [11, 12]
        },
        {
            name: 'Youth Leadership Summit',
            description: 'Develop leadership potential and engage with community leaders.',
            skills: ['Leadership', 'Communication', 'Teamwork', 'Civic Engagement'],
            benefits: ['Networking', 'Skill Development', 'Mentorship', 'Certificates'],
            gradeLevels: [10, 11, 12]
        },
        {
            name: 'Pre-College Academic Program',
            description: 'Experience college-level coursework and explore majors.',
            skills: ['Academic Skills', 'Time Management', 'Independent Learning', 'Subject Knowledge'],
            benefits: ['College Credits', 'College Admissions', 'Scholarships', 'Skill Development'],
            gradeLevels: [11, 12]
        },
        {
            name: 'Coding Bootcamps for Teens',
            description: 'Intensive training in programming languages and software development.',
            skills: ['Programming', 'Problem Solving', 'Technical Skills', 'Project Management'],
            benefits: ['Certifications', 'Internship Opportunities', 'Skill Development', 'Job Placement Assistance'],
            gradeLevels: [9, 10, 11, 12]
        }
    ];

    this.scholarships = [
        {
            name: 'Academic Excellence Scholarship',
            description: 'Awarded to students with outstanding academic records.',
            criteria: ['High GPA', 'Strong Test Scores', 'Leadership'],
            benefits: ['Full Tuition', 'Partial Tuition', 'Stipend'],
            gradeLevels: [12]
        },
        {
            name: 'STEM Scholarship',
            description: 'For students pursuing Science, Technology, Engineering, and Mathematics fields.',
            criteria: ['STEM major', 'Academic Merit', 'Extracurriculars'],
            benefits: ['Full Tuition', 'Research Grants', 'Mentorship'],
            gradeLevels: [12]
        },
        {
            name: 'Community Service Scholarship',
            description: 'Recognizes students with significant community involvement.',
            criteria: ['Volunteer Hours', 'Leadership in Service', 'Impact'],
            benefits: ['Partial Tuition', 'Book Stipend'],
            gradeLevels: [12]
        },
        {
            name: 'Innovation & Entrepreneurship Scholarship',
            description: 'Supports young innovators and aspiring entrepreneurs.',
            criteria: ['Innovative Project', 'Business Plan', 'Leadership'],
            benefits: ['Seed Funding', 'Mentorship', 'Tuition Support'],
            gradeLevels: [12]
        }
    ];
};
