class LoanCalculator {
    constructor() {
        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        this.loanAmountInput = document.getElementById('loanAmount');
        this.interestRateInput = document.getElementById('interestRate');
        this.loanDurationYearsInput = document.getElementById('loanDurationYears');
        this.loanDurationMonthsInput = document.getElementById('loanDurationMonths');
        this.calculateBtn = document.getElementById('calculateBtn');
        this.resultsCard = document.getElementById('resultsCard');
        this.amortizationSection = document.getElementById('amortizationSection');
        
        // Elements d'affichage des résultats
        this.monthlyPaymentElement = document.getElementById('monthlyPayment');
        this.totalCostElement = document.getElementById('totalCost');
        this.totalInterestElement = document.getElementById('totalInterest');
        this.totalDurationElement = document.getElementById('totalDuration');
        this.amortizationBody = document.getElementById('amortizationBody');
    }

    attachEventListeners() {
        this.calculateBtn.addEventListener('click', () => this.calculateLoan());
        
        // Mise à jour en temps réel
        [this.loanAmountInput, this.interestRateInput, this.loanDurationYearsInput, this.loanDurationMonthsInput].forEach(input => {
            input.addEventListener('input', () => {
                if (this.resultsCard.style.display !== 'none') {
                    this.calculateLoan();
                }
            });
        });

        // Synchronisation années/mois
        this.loanDurationYearsInput.addEventListener('change', () => this.validateDuration());
        this.loanDurationMonthsInput.addEventListener('change', () => this.validateDuration());
    }

    validateDuration() {
        const years = parseInt(this.loanDurationYearsInput.value) || 0;
        const months = parseInt(this.loanDurationMonthsInput.value) || 0;
        
        // Limiter les mois à 11
        if (months >= 12) {
            const additionalYears = Math.floor(months / 12);
            this.loanDurationYearsInput.value = years + additionalYears;
            this.loanDurationMonthsInput.value = months % 12;
        }
    }

    calculateLoan() {
        try {
            const loanAmount = parseFloat(this.loanAmountInput.value);
            const annualInterestRate = parseFloat(this.interestRateInput.value);
            const years = parseInt(this.loanDurationYearsInput.value) || 0;
            const months = parseInt(this.loanDurationMonthsInput.value) || 0;
            
            // Validation des entrées
            if (loanAmount <= 0 || annualInterestRate <= 0 || (years === 0 && months === 0)) {
                this.showError('Veuillez remplir tous les champs avec des valeurs valides.');
                return;
            }

            const totalMonths = (years * 12) + months;
            const monthlyInterestRate = annualInterestRate / 100 / 12;

            // Calcul de la mensualité (formule standard)
            const monthlyPayment = this.calculateMonthlyPayment(loanAmount, monthlyInterestRate, totalMonths);
            
            // Calcul des totaux
            const totalCost = monthlyPayment * totalMonths;
            const totalInterest = totalCost - loanAmount;

            // Affichage des résultats
            this.displayResults(monthlyPayment, totalCost, totalInterest, totalMonths);
            
            // Génération du tableau d'amortissement
            this.generateAmortizationTable(loanAmount, monthlyInterestRate, monthlyPayment, totalMonths);

        } catch (error) {
            this.showError('Une erreur est survenue lors du calcul. Veuillez vérifier vos entrées.');
            console.error('Erreur de calcul:', error);
        }
    }

    calculateMonthlyPayment(principal, monthlyRate, months) {
        if (monthlyRate === 0) {
            return principal / months;
        }
        
        // Formule: M = P * [r(1+r)^n] / [(1+r)^n - 1]
        const factor = Math.pow(1 + monthlyRate, months);
        return principal * (monthlyRate * factor) / (factor - 1);
    }

    displayResults(monthlyPayment, totalCost, totalInterest, totalMonths) {
        // Formatage des nombres
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('fr-FR', {
                style: 'currency',
                currency: 'XOF',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount).replace('XOF', 'FCFA');
        };

        this.monthlyPaymentElement.textContent = formatCurrency(monthlyPayment);
        this.totalCostElement.textContent = formatCurrency(totalCost);
        this.totalInterestElement.textContent = formatCurrency(totalInterest);
        this.totalDurationElement.textContent = `${totalMonths} mois`;

        // Affichage de la carte de résultats
        this.resultsCard.style.display = 'block';
        this.amortizationSection.style.display = 'block';
    }

    generateAmortizationTable(principal, monthlyRate, monthlyPayment, totalMonths) {
        this.amortizationBody.innerHTML = '';
        
        let remainingBalance = principal;
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('fr-FR', {
                style: 'currency',
                currency: 'XOF',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount).replace('XOF', 'FCFA');
        };

        for (let month = 1; month <= totalMonths; month++) {
            const interestPayment = remainingBalance * monthlyRate;
            const principalPayment = monthlyPayment - interestPayment;
            
            remainingBalance -= principalPayment;
            
            // Arrondi pour éviter les problèmes de précision
            remainingBalance = Math.max(0, remainingBalance);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${month}</td>
                <td>${formatCurrency(monthlyPayment)}</td>
                <td>${formatCurrency(principalPayment)}</td>
                <td>${formatCurrency(interestPayment)}</td>
                <td>${formatCurrency(remainingBalance)}</td>
            `;

            this.amortizationBody.appendChild(row);

            // Arrêter l'affichage après 60 lignes pour des raisons de performance
            if (month > 60) {
                const summaryRow = document.createElement('tr');
                summaryRow.innerHTML = `
                    <td colspan="5" style="text-align: center; font-weight: bold; background: #f8f9fa;">
                        ... ${totalMonths - month} mois supplémentaires ...
                    </td>
                `;
                this.amortizationBody.appendChild(summaryRow);
                break;
            }
        }
    }

    showError(message) {
        // Créer une notification d'erreur
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e74c3c;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(errorDiv);

        // Supprimer la notification après 3 secondes
        setTimeout(() => {
            errorDiv.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(errorDiv);
            }, 300);
        }, 3000);
    }
}

// Initialisation du calculateur quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    new LoanCalculator();
});

// Ajout des animations CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
