package abdm

import "encore.dev/rlog"

func safeInfo(message string, keysAndValues ...any) {
	defer func() { _ = recover() }()
	rlog.Info(message, keysAndValues...)
}

func safeWarn(message string, keysAndValues ...any) {
	defer func() { _ = recover() }()
	rlog.Warn(message, keysAndValues...)
}

func safeError(message string, keysAndValues ...any) {
	defer func() { _ = recover() }()
	rlog.Error(message, keysAndValues...)
}
