// Returns an error message, or '' if the card details are acceptable.
// The card is only checked, never stored or logged.

// Luhn checksum: catches mistyped card numbers
function passesLuhn(digits) {
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
        let d = Number(digits[digits.length - 1 - i]);
        if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
        sum += d;
    }
    return sum % 10 === 0;
}

function validateCard(cardNumber, expiry, now = new Date()) {
    if (typeof cardNumber !== 'string' || typeof expiry !== 'string') {
        return 'Card number and expiry date are required';
    }

    const digits = cardNumber.replace(/[ -]/g, '');
    if (!/^\d{13,19}$/.test(digits) || /^0+$/.test(digits) || !passesLuhn(digits)) {
        return 'Invalid card number';
    }

    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry.trim());
    if (!match) return 'Expiry date must be MM/YY';

    // a card stays valid until the end of its expiry month
    const firstInvalidDay = new Date(2000 + Number(match[2]), Number(match[1]), 1);
    if (now >= firstInvalidDay) return 'Card has expired';

    return '';
}

module.exports = validateCard;
