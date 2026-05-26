import { Schema, model, type HydratedDocument, type Model } from "mongoose";

export interface RefreshTokenRecord {
  token: string;
  createdAt: Date;
}

export interface UserAttrs {
  email: string;
  passwordHash: string;
  name: string;
}

export interface UserDoc extends UserAttrs {
  refreshTokens: RefreshTokenRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export type UserHydrated = HydratedDocument<UserDoc>;
export type UserModel = Model<UserDoc>;

const refreshTokenSchema = new Schema<RefreshTokenRecord>(
  {
    token: { type: String, required: true },
    createdAt: { type: Date, default: () => new Date() },
  },
  { _id: false },
);

const userSchema = new Schema<UserDoc, UserModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    refreshTokens: { type: [refreshTokenSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        const r = ret as Record<string, unknown>;
        delete r.passwordHash;
        delete r.refreshTokens;
        delete r.__v;
        return r;
      },
    },
  },
);

export const User = model<UserDoc, UserModel>("User", userSchema);
