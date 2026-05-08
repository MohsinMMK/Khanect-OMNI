package mobile

import (
	"fmt"
	"reflect"
	"strings"
	"sync"

	"github.com/go-playground/validator/v10"
)

var (
	validate *validator.Validate
	once     sync.Once
)

func init() {
	once.Do(func() {
		validate = validator.New()

		validate.RegisterTagNameFunc(func(fld reflect.StructField) string {
			name := strings.SplitN(fld.Tag.Get("json"), ",", 2)[0]
			if name == "-" {
				return fld.Name
			}
			return name
		})

		_ = validate.RegisterValidation("vital_temp", func(fl validator.FieldLevel) bool {
			v := fl.Field().Float()
			return v >= 30.0 && v <= 45.0
		})
		_ = validate.RegisterValidation("vital_pulse", func(fl validator.FieldLevel) bool {
			v := fl.Field().Int()
			return v >= 30 && v <= 250
		})
		_ = validate.RegisterValidation("vital_bp", func(fl validator.FieldLevel) bool {
			v := fl.Field().Int()
			return v >= 0 && v <= 300
		})
		_ = validate.RegisterValidation("vital_spo2", func(fl validator.FieldLevel) bool {
			v := fl.Field().Float()
			return v >= 0.0 && v <= 100.0
		})
	})
}

// ValidationErrors joins validator errors into a readable message.
func ValidationErrors(err validator.ValidationErrors) string {
	var msgs []string
	for _, e := range err {
		msgs = append(msgs, fmt.Sprintf("%s: %s", e.Field(), e.Tag()))
	}
	return strings.Join(msgs, "; ")
}
