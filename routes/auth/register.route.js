const express = require('express');
const { v4: uuidv4 } = require('uuid');
const logger = require('../../utils/logger');
const { getHashedPassword } = require('../../utils/hashed.functions');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../utils/file.function');
const router = express.Router();

/**
 * @swagger
 * /register:
 *   post:
 *     summary: Register new user
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstname
 *               - lastname
 *               - email
 *               - password
 *             properties:
 *               firstname:
 *                 type: string
 *                 example: "John"
 *               lastname:
 *                 type: string
 *                 example: "Clark"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "zlava.mag@gmail.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "11111111"
 *     responses:
 *       201:
 *         description: User was successfully created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                  message:
 *                    type: string
 *                    example: "User 'Zlava Zablotski' was successfully created"
 *       400:
 *         description: Bad request - missing fields or email already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               missingFields:
 *                 value: "All fields are required"
 *               emailExists:
 *                 value: "User with this email 'zlava.mag@gmail.com' already exists"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Server error"
 */
router.post('/register', async (req, res) => {
    const { firstname, lastname, email, password } = req.body;

    if (!firstname || !lastname || !email || !password) {
        logger.error('All fields are required');
        return res.status(400).json({ message: 'All fields are requered' });
    }
    try {
        const database = await readDataFromFile();

        if (database.users.some((user) => user.email === email)) {
            logger.error(`User with this email '${email}' already exists`);
            return res.status(400).json({
                message: `User with this email '${email}' already exists`,
            });
        }

        const hashedPassword = await getHashedPassword(password);
        const newUser = {
            id: uuidv4(),
            firstname: firstname,
            lastname: lastname,
            email: email,
            password: hashedPassword,
        };

        database.users.push(newUser);

        await writeDataInFile(database);

        logger.info(
            `User was '${firstname} ${lastname}' successfully created `
        );
        res.status(201).json({
            message: `User was '${firstname} ${lastname}' successfully created `,
        });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
