# 04-2 Summary

## Outcome

Made the mobile store submission path explicit and safer by:

- renaming Android submit placeholders in both `eas.json` files to `google-play-service-account.json`
- validating missing Android service-account files and iOS submit credentials through the shared release preflight
- adding `.gitignore` guardrails for common mobile credential artifacts

## Notes

- The repo still does not contain Apple or Google credentials.
- EAS config is clearer, but actual store submission remains blocked on external account setup and secret distribution.
