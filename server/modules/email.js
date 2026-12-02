const nodemailer = require('nodemailer');

const ERROR_EMAIL_ADDRESS = 'sebastian.rosloniec@gmail.com';

const transporter = nodemailer.createTransport({
	service: 'gmail',
	auth: {
		// NOTE: Dev-only stub credentials for a throwaway Gmail account used while prototyping (2020). The account no longer exists, so this grants no access.
		user: 'animalysis.reports@gmail.com',
		pass: 'nppnokdwwmyaqvjc',
	},
});

const sendErrorEmailToDev = ({ error, msg }) =>
	transporter.sendMail({
		from: 'animalysis.reports@gmail.com',
		to: ERROR_EMAIL_ADDRESS,
		subject: 'Animalysis error',
		text: `${msg} \n${error} \n${JSON.stringify(error)}`,
	});

module.exports = { transporter, sendErrorEmailToDev };
