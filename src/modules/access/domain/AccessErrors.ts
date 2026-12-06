import { DomainError } from "@/modules/shared/domain/DomainError";

export class InvalidCredentialsError extends DomainError {
  readonly code = "invalid_credentials";

  constructor() {
    super("Those credentials do not fit");
  }
}

export class ReaderAccessNotConfiguredError extends DomainError {
  readonly code = "reader_access_not_configured";

  constructor() {
    super("No reader password has been set yet");
  }
}

export class AuthorAlreadyRegisteredError extends DomainError {
  readonly code = "author_already_registered";

  constructor() {
    super("This blog already has an author");
  }
}

export class AccessDeniedError extends DomainError {
  readonly code = "access_denied";

  constructor() {
    super("You do not have access to this action");
  }
}

export class InvalidSetupTokenError extends DomainError {
  readonly code = "invalid_setup_token";

  constructor() {
    super("The setup token does not match");
  }
}
