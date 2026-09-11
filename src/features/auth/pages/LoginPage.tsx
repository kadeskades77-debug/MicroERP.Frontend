import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { authStore } from "../store/authStore";
import {
  loginSchema,
  type LoginFormData,
} from "../schemas/loginSchema";

export function LoginPage() {
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      userName: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError("");

    try {
      const result = await authStore.login(data);

      if (!result.success) {
        setServerError(result.message);
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch {
      setServerError(t("login.serverError"));
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        backgroundColor: "background.default",
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 400,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={3}>
            <Box sx={{ textAlign: "center" }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 3,
                  bgcolor: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "primary.contrastText",
                  fontWeight: 700,
                  fontSize: "1.25rem",
                  mx: "auto",
                  mb: 2,
                }}
              >
                M
              </Box>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}
              >
                {t("login.title")}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {t("login.subtitle")}
              </Typography>
            </Box>

            {serverError && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {serverError}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <Stack spacing={2.5}>
                <TextField
                  label={t("login.username")}
                  fullWidth
                  autoComplete="username"
                  disabled={isSubmitting}
                  error={!!errors.userName}
                  helperText={errors.userName?.message}
                  {...register("userName")}
                />

                <TextField
                  label={t("login.password")}
                  type="password"
                  fullWidth
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  {...register("password")}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={isSubmitting}
                  sx={{ py: 1.25, mt: 0.5 }}
                >
                  {isSubmitting ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    t("login.signIn")
                  )}
                </Button>
              </Stack>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
