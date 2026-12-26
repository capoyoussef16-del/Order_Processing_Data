// Returns an error message, or '' if the payment details are acceptable.
// The details are only checked, never stored or logged.
const validateCard = require('./card.validation');

function validatePayment(method, { cardNumber, expiry, giftCardCode }) {
    if (method === 'card') return validateCard(cardNumber, expiry);

    // gift card: exactly 12 letters or digits
    if (typeof giftCardCode !== 'string' || !/^[A-Za-z0-9]{12}$/.test(giftCardCode)) {
        return 'Gift card code must be exactly 12 letters or numbers';
    }
    return '';
}

module.exports = validatePayment;
