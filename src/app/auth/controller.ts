import type { Request, Response } from "express";
import { signupPayloadModel } from "./models";

class AuthenticationController {
  public async handleSignup(req: Request, res: Response) {
    const validationResult = await signupPayloadModel.safeParseAsync(req.body);

    if (validationResult.error)
      return res.status(400).json({
        message: "body validation failed",
        error: validationResult.error.issues,
      });

    const { firstName, lastName, email, password } = validationResult.data;

    res.json({ message: "User signed up successfully" });
  }

  public async handleSignin(req: Request, res: Response) {
    const { email, password } = req.body;
    const validationResult = await signupPayloadModel.safeParseAsync(req.body);

    if (validationResult.error)
      return res.status(400).json({
        message: "body validation failed",
        error: validationResult.error.issues,
      });
    // Handle user signin logic here
    res.json({ message: "User signed in successfully" });
  }
}

export default AuthenticationController;
