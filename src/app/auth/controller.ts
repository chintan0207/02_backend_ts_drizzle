import type { Request, Response } from "express";
import { signinPayloadModel, signupPayloadModel } from "./models";
import { db } from "../../db";
import { userTable } from "../../db/schema";
import { eq } from "drizzle-orm";
import { createHmac, randomBytes } from "node:crypto";
import { createUserToken, UserTokenPayload } from "./utils/token";

class AuthenticationController {
  public async handleSignup(req: Request, res: Response) {
    const validationResult = await signupPayloadModel.safeParseAsync(req.body);

    if (validationResult.error)
      return res.status(400).json({
        message: "body validation failed",
        error: validationResult.error.issues,
      });

    const { firstName, lastName, email, password } = validationResult.data;

    const userEmailResult = await db
      .select()
      .from(userTable)
      .where(eq(userTable.email, email));

    if (userEmailResult.length > 0)
      return res.status(400).json({
        error: "duplicate entry",
        message: `User with email ${email} already exists`,
      });

    const salt = randomBytes(32).toString(`hex`);
    const hash = createHmac("sha256", salt).update(password).digest("hex");

    const [result] = await db
      .insert(userTable)
      .values({
        firstName,
        lastName,
        email,
        password: hash,
        salt,
      })
      .returning({ id: userTable?.id });

    res.status(201).json({
      message: "user has been created successfully",
      data: { id: result?.id },
    });
  }

  public async handleSignin(req: Request, res: Response) {
    const { email, password } = req.body;
    const validationResult = await signinPayloadModel.safeParseAsync(req.body);
    console.log("validationResult", validationResult.error);
    console.log("validationResult", validationResult.error?.issues);

    if (validationResult.error)
      return res.status(400).json({
        message: "body validation failed",
        error: validationResult.error.issues,
      });

    const [user] = await db
      .select()
      .from(userTable)
      .where(eq(userTable.email, email));

    if (!user)
      return res.status(400).json({
        message: `User with this email ${email} not exists`,
      });

    const salt = user.salt!;
    const hash = createHmac("sha256", salt).update(password).digest("hex");

    if (user.password !== hash)
      return res.status(400).json({ message: `Invalid email or password` });

    const token = createUserToken({ id: user.id });

    return res.json({ message: "Signin Success", data: { token } });
  }

  public async handleMe(req: Request, res: Response) {
    //@ts-ignore
    const { id } = req.user as UserTokenPayload;

    const [userDetails] = await db
      .select()
      .from(userTable)
      .where(eq(userTable.id, id));

    return res.json({
      firstName: userDetails?.firstName,
      lastName: userDetails?.lastName,
      email: userDetails?.email,
    });
  }
}

export default AuthenticationController;
