"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const common_1 = require("../../common");
const user_repository_1 = require("../../DB/models/user/user.repository");
class AuthService {
    userRepository;
    mailProvider;
    cacheProvider;
    constructor(mailProvider, cacheProvider) {
        this.userRepository = new user_repository_1.UserRepository();
        this.mailProvider = mailProvider;
        this.cacheProvider = cacheProvider;
    }
    async signup(signupDTO) {
        const { email } = signupDTO;
        const userExist = await this.userRepository.getOne({ email });
        if (userExist)
            throw new common_1.ConflictException("user already exists.");
        signupDTO.password = await (0, common_1.hash)(signupDTO.password);
        if (signupDTO.phoneNumber)
            signupDTO.phoneNumber = (0, common_1.encryption)(signupDTO.phoneNumber);
        //otp
        const otp = (0, common_1.generateOTP)();
        //send email
        await this.mailProvider.send(signupDTO.email, "confirm email", `<p>Your OTP to verify your account is ${otp}</p>`);
        //save otp into cache DB
        await this.cacheProvider.set(`${signupDTO.email}:otp`, otp, 3 * 60);
        await this.cacheProvider.set(signupDTO.email, JSON.stringify(signupDTO), 3 * 24 * 60 * 60);
        return { message: "OTP sent successfully. Please verify your account." };
    }
    async verifyAccount(verifyAccountDTO) {
        const userData = await this.cacheProvider.get(verifyAccountDTO.email);
        if (!userData)
            throw new common_1.NotFoundException("User not found.");
        //verify OTP
        const otp = await this.cacheProvider.get(`${verifyAccountDTO.email}:otp`);
        if (!otp)
            throw new common_1.BadRequestException("Expired otp.");
        if (otp != verifyAccountDTO.otp)
            throw new common_1.BadRequestException("OTP not valid.");
        //real user
        await this.userRepository.create(JSON.parse(userData));
        //delete otp
        await this.cacheProvider.delete(`${verifyAccountDTO.email}:otp`);
        await this.cacheProvider.delete(`${verifyAccountDTO.email}`);
    }
    async login(login) {
        const userExist = await this.userRepository.getOne({ email: login.email });
        if (!userExist)
            throw new common_1.NotFoundException("Invalid credentials.");
        const isMatch = await (0, common_1.compare)(login.password, userExist.password);
        if (!isMatch)
            throw new common_1.NotFoundException("Invalid credentials.");
        // Generate Token
        const token = jsonwebtoken_1.default.sign({ sub: userExist._id, email: userExist.email }, process.env.JWT_SECRET || "default_secret", { expiresIn: "7d" });
        return { token, message: "Login successful" };
    }
    async resetPassword(resetPasswordDTO) {
        const userExist = await this.userRepository.getOne({
            email: resetPasswordDTO.email,
        });
        if (!userExist)
            throw new common_1.NotFoundException("User not found.");
        const otp = await this.cacheProvider.get(`${resetPasswordDTO.email}:otp`);
        if (otp !== resetPasswordDTO.otp)
            throw new common_1.BadRequestException("Invalid otp.");
        resetPasswordDTO.newPassword = await (0, common_1.hash)(resetPasswordDTO.newPassword);
        await this.userRepository.updateOne({ email: resetPasswordDTO.email }, { password: resetPasswordDTO.newPassword });
    }
    async sendOTP(sendOtpDTO) {
        const userExistInDB = await this.userRepository.getOne({
            email: sendOtpDTO.email,
        });
        const userExistInCache = await this.cacheProvider.get(sendOtpDTO.email);
        if (!userExistInCache && !userExistInDB)
            throw new common_1.BadRequestException("user not found, please signup");
        const otpExist = await this.cacheProvider.get(`${sendOtpDTO.email}:otp`);
        if (otpExist)
            throw new common_1.BadRequestException("Already have a valid OTP.");
        const otp = (0, common_1.generateOTP)();
        await this.mailProvider.send(sendOtpDTO.email, "resend otp", `<p>Your OTP is ${otp}</p>`);
        await this.cacheProvider.set(`${sendOtpDTO.email}:otp`, otp, 3 * 60);
    }
}
exports.default = new AuthService(common_1.nodeMailerProvider, common_1.redisCacheProvider);
