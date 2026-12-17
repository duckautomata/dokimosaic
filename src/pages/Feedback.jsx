import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Page, { Loading } from "../components/Page";
import TextInput from "../components/TextInput";
import TurnstileWidget from "../components/TurnstileWidget";
import UnsavedChangesGuard from "../components/UnsavedChangesGuard";
import { fetchPublicConfig, submitSuggestion } from "../utils/contentApi";
import { LOG_ERROR } from "../utils/debug";

const BACK = { to: "/", label: "Back to Home" };

export default function Feedback() {
    const [cfg, setCfg] = useState(null);
    const [cfgError, setCfgError] = useState(null);

    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");

    const [turnstileToken, setTurnstileToken] = useState(null);
    const turnstileResetRef = useRef(null);

    const [busy, setBusy] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        fetchPublicConfig()
            .then(setCfg)
            .catch((err) => {
                LOG_ERROR("Failed to fetch public config", err);
                setCfgError(err.message);
            });
    }, []);

    // When the server has Turnstile disabled, skip the widget entirely and
    // satisfy the token gate with an empty string.
    useEffect(() => {
        if (cfg && cfg.turnstile_enabled === false) {
            setTurnstileToken("");
        }
    }, [cfg]);

    const canSubmit = message.trim().length > 0 && turnstileToken !== null && !busy;
    const isDirty = !success && (subject.trim().length > 0 || message.trim().length > 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!canSubmit) return;
        setError(null);
        setBusy("submitting");
        try {
            const payload = {
                suggestion_type: "general",
                subject: subject.trim(),
                message: message.trim(),
            };
            const result = await submitSuggestion({
                token: turnstileToken,
                kind: "new",
                payload,
            });
            setSuccess(result);
        } catch (err) {
            LOG_ERROR("Submit failed", err);
            setError(`Submission failed: ${err.message}`);
        } finally {
            setBusy(null);
            turnstileResetRef.current?.();
        }
    };

    if (cfgError) {
        return (
            <Page back={BACK}>
                <Alert severity="error">Failed to load feedback config: {cfgError}</Alert>
            </Page>
        );
    }

    if (!cfg) return <Loading>Loading feedback form…</Loading>;

    if (success) {
        return (
            <Page
                title="Thanks!"
                description={
                    <>
                        Your feedback has been received. Reference ID: <code>{success.id}</code>
                    </>
                }
            >
                <Button component={Link} to={BACK.to} variant="contained">
                    {BACK.label}
                </Button>
            </Page>
        );
    }

    return (
        <Page
            back={BACK}
            title="Feedback"
            description="Have a suggestion to improve Dokimosaic: an algorithm idea, a bug, anything? Send it here."
        >
            <UnsavedChangesGuard when={isDirty} />
            <Stack component="form" spacing={3} onSubmit={handleSubmit}>
                <TextInput
                    id="feedback-subject"
                    label="Subject (optional)"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    inputProps={{ maxLength: 200 }}
                />

                <TextInput
                    id="feedback-message"
                    label="Message"
                    required
                    multiline
                    minRows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    inputProps={{ maxLength: 5000 }}
                />

                {cfg.turnstile_enabled !== false && (
                    <TurnstileWidget
                        siteKey={cfg.turnstile_site_key}
                        onToken={setTurnstileToken}
                        resetRef={turnstileResetRef}
                    />
                )}

                {error && <Alert severity="error">{error}</Alert>}

                <Box>
                    <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        loading={busy === "submitting"}
                        loadingPosition="start"
                        disabled={!canSubmit}
                    >
                        {busy === "submitting" ? "Submitting…" : "Submit Feedback"}
                    </Button>
                </Box>
            </Stack>
        </Page>
    );
}
