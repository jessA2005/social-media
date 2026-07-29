import jwt from "jsonwebtoken";
import {
  BadRequestException,
  ConflictException,
  encryption,
  generateOTP,
  hash,
  compare,
  NotFoundException,
  SYS_PROVIDER,
  SYS_ROLE,
  EmailProvider,
  nodeMailerProvider,
  ICacheProvider,
  redisCacheProvider
} from "../../common";
import { UserRepository } from "../../DB/models/user/user.repository";
import {
  LoginDTO,
  ResetPasswordDTO,
  SendOtpDTO,
  SignupDTO,
  VerifyAccountDTO,
} from "./auth.dto";

class AuthService {
  private userRepository: UserRepository;
  private mailProvider: EmailProvider;
  private cacheProvider: ICacheProvider;

  constructor(mailProvider: EmailProvider, cacheProvider: ICacheProvider) {
    this.userRepository = new UserRepository();
    this.mailProvider = mailProvider;
    this.cacheProvider = cacheProvider;
  }

  async signup(signupDTO: SignupDTO) {
    const { email } = signupDTO;
    const userExist = await this.userRepository.getOne({ email });
    if (userExist) throw new ConflictException("user already exists.");
    signupDTO.password = await hash(signupDTO.password);
    if (signupDTO.phoneNumber)
      signupDTO.phoneNumber = encryption(signupDTO.phoneNumber);
    //otp
    const otp = generateOTP();
    //send email
    await this.mailProvider.send(
      signupDTO.email,
      "confirm email",
      `<p>Your OTP to verify your account is ${otp}</p>`
    );
    //save otp into cache DB
    await this.cacheProvider.set(`${signupDTO.email}:otp`, otp, 3 * 60);
    await this.cacheProvider.set(
      signupDTO.email,
      JSON.stringify(signupDTO),
      3 * 24 * 60 * 60,
    );
    return { message: "OTP sent successfully. Please verify your account." };
  }
  async verifyAccount(verifyAccountDTO: VerifyAccountDTO) {
    const userData = await this.cacheProvider.get(verifyAccountDTO.email);
    if (!userData) throw new NotFoundException("User not found.");

    //verify OTP
    const otp = await this.cacheProvider.get(`${verifyAccountDTO.email}:otp`);
    if (!otp) throw new BadRequestException("Expired otp.");
    if (otp != verifyAccountDTO.otp)
      throw new BadRequestException("OTP not valid.");

    //real user
    await this.userRepository.create(JSON.parse(userData));

    //delete otp
    await this.cacheProvider.delete(`${verifyAccountDTO.email}:otp`);
    await this.cacheProvider.delete(`${verifyAccountDTO.email}`);
  }
  async login(login: LoginDTO) {
    const userExist = await this.userRepository.getOne({ email: login.email });
    if (!userExist) throw new NotFoundException("Invalid credentials.");
    const isMatch = await compare(login.password, userExist.password);
    if (!isMatch) throw new NotFoundException("Invalid credentials.");
    
    // Generate Token
    const token = jwt.sign(
      { sub: userExist._id, email: userExist.email }, 
      process.env.JWT_SECRET || "default_secret", 
      { expiresIn: "7d" }
    );
    return { token, message: "Login successful" };
  }
  async resetPassword(resetPasswordDTO: ResetPasswordDTO) {
    const userExist = await this.userRepository.getOne({
      email: resetPasswordDTO.email,
    });
    if (!userExist) throw new NotFoundException("User not found.");
    const otp = await this.cacheProvider.get(`${resetPasswordDTO.email}:otp`);
    if (otp !== resetPasswordDTO.otp)
      throw new BadRequestException("Invalid otp.");
    resetPasswordDTO.newPassword = await hash(resetPasswordDTO.newPassword);
    await this.userRepository.updateOne(
      { email: resetPasswordDTO.email },
      { password: resetPasswordDTO.newPassword },
    );
  }

  async sendOTP(sendOtpDTO: SendOtpDTO) {
    const userExistInDB = await this.userRepository.getOne({
      email: sendOtpDTO.email,
    });
    const userExistInCache = await this.cacheProvider.get(sendOtpDTO.email);
    if (!userExistInCache && !userExistInDB)
      throw new BadRequestException("user not found, please signup");
    const otpExist = await this.cacheProvider.get(`${sendOtpDTO.email}:otp`);
    if (otpExist) throw new BadRequestException("Already have a valid OTP.");
    const otp = generateOTP();
    await this.mailProvider.send(
      sendOtpDTO.email,
      "resend otp",
      `<p>Your OTP is ${otp}</p>`
    );
    await this.cacheProvider.set(`${sendOtpDTO.email}:otp`, otp, 3 * 60);
  }
}
export default new AuthService(nodeMailerProvider, redisCacheProvider);
