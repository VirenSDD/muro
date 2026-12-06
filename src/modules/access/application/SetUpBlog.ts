import { timingSafeEqualStrings } from "@/modules/shared/domain/timingSafeEqualStrings";
import { InvalidSetupTokenError } from "../domain/AccessErrors";
import type { ChangeReaderPassword } from "./ChangeReaderPassword";
import type { RegisterAuthor } from "./RegisterAuthor";

export class SetUpBlog {
  constructor(
    private readonly expectedSetupToken: string | undefined,
    private readonly registerAuthor: RegisterAuthor,
    private readonly changeReaderPassword: ChangeReaderPassword,
  ) {}

  isAvailable(): boolean {
    return this.expectedSetupToken !== undefined;
  }

  async execute(command: { setupToken: string; email: string; password: string; readerPassword: string }): Promise<void> {
    if (!this.expectedSetupToken || !timingSafeEqualStrings(command.setupToken, this.expectedSetupToken)) {
      throw new InvalidSetupTokenError();
    }
    await this.registerAuthor.execute({ email: command.email, password: command.password });
    await this.changeReaderPassword.execute({ newPassword: command.readerPassword });
  }
}
