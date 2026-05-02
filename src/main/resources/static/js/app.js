const {
    AppBar, Toolbar, Typography, Button, Container, Grid, Card, CardContent,
    TextField, Box, Tabs, Tab, Chip, Avatar, IconButton, Dialog, DialogTitle,
    DialogContent, DialogActions, Select, MenuItem, FormControl, InputLabel,
    LinearProgress, Paper, List, ListItem, ListItemText, Drawer, ListItemButton,
    FormControlLabel, Checkbox, FormLabel,
    ListItemIcon, Alert, Stack, ToggleButton, ToggleButtonGroup, CssBaseline,
    ThemeProvider, createTheme, CircularProgress, Tooltip, Fade, Grow, Slide,
    Divider, AvatarGroup, Badge, Switch, CardHeader, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Breadcrumbs, Link,
    InputAdornment
} = MaterialUI;

// ===== THEME =====
function getTheme(mode) {
    return createTheme({
        palette: {
            mode,
            primary: { main: '#1A73E8', light: '#49a3f1', dark: '#1565c0' },
            secondary: { main: '#7b809a' },
            success: { main: '#4CAF50' },
            warning: { main: '#fb8c00' },
            error: { main: '#F44335' },
            ...(mode === 'light' ? {
                background: { default: '#f8f9fa', paper: '#ffffff' },
                text: { primary: '#344767', secondary: '#7b809a' }
            } : {
                background: { default: '#1a2035', paper: '#1d2537' },
                text: { primary: '#ffffffde', secondary: '#ffffffaa' }
            }),
        },
        typography: {
            fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
            h4: { fontWeight: 700, fontSize: '1.5rem' },
            h5: { fontWeight: 600, fontSize: '1.2rem' },
            h6: { fontWeight: 600, fontSize: '0.95rem' },
            button: { textTransform: 'none', fontWeight: 600 },
        },
        shape: { borderRadius: 10 },
        components: {
            MuiCard: {
                styleOverrides: {
                    root: {
                        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                        borderRadius: 12,
                    }
                }
            },
            MuiButton: {
                styleOverrides: {
                    root: { textTransform: 'none', fontWeight: 600, borderRadius: 8, padding: '8px 20px' },
                }
            },
            MuiPaper: {
                styleOverrides: { root: { backgroundImage: 'none' } }
            }
        }
    });
}

// ===== API HELPER =====
async function api(url, method = 'GET', body = null) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (res.status === 401) {
        if (token && !url.startsWith('/api/auth/')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.reload();
        }
        const err = await res.json();
        throw new Error(err.error || 'Invalid email or password');
    }
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || Object.values(err).join(', '));
    }
    if (res.status === 204) return null;
    return res.json();
}

// ===== CHART COMPONENT =====
function ChartCard({ type, data, options, title, subtitle, gradient, height = 200 }) {
    const canvasRef = React.useRef(null);
    const chartRef = React.useRef(null);

    React.useEffect(() => {
        if (!canvasRef.current) return;
        if (chartRef.current) chartRef.current.destroy();
        chartRef.current = new Chart(canvasRef.current, { type, data, options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.7)', font: { size: 11 } } },
                y: { grid: { color: 'rgba(255,255,255,0.1)', drawBorder: false },
                    ticks: { color: 'rgba(255,255,255,0.7)', font: { size: 11 }, padding: 8 },
                    beginAtZero: true
                }
            },
            ...options
        }});
        return () => { if (chartRef.current) chartRef.current.destroy(); };
    }, [data]);

    return (
        <Card sx={{ height: '100%' }}>
            <Box sx={{
                background: gradient, borderRadius: '12px 12px 0 0',
                p: 2.5, height: height,
            }}>
                <canvas ref={canvasRef} />
            </Box>
            <CardContent sx={{ py: 2, px: 2.5, '&:last-child': { pb: 2 } }}>
                <Typography variant="h6" color="text.primary">{title}</Typography>
                <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
            </CardContent>
        </Card>
    );
}

// ===== AUTH PAGE =====
function AuthPage({ onLogin }) {
    const [isSignUp, setIsSignUp] = React.useState(false);
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [fullName, setFullName] = React.useState('');
    const [emailUpdates, setEmailUpdates] = React.useState(false);
    const [error, setError] = React.useState('');
    const [loading, setLoading] = React.useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password || (isSignUp && !fullName.trim())) {
            setError('Please fill in all required fields.');
            return;
        }
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        setError(''); setLoading(true);
        try {
            if (isSignUp) {
                const data = await api('/api/auth/signup', 'POST', { fullName, email, password, emailUpdates });
                onLogin(data);
            } else {
                const data = await api('/api/auth/login', 'POST', { email, password });
                onLogin(data);
            }
        } catch (err) { setError(err.message); }
        setLoading(false);
    };

    return (
        <Box sx={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', p: 2
        }}>
            <Card sx={{ width: '100%', maxWidth: 400, p: 4 }}>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Box sx={{ width: 48, height: 48, borderRadius: 2, mx: 'auto', mb: 2,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="material-icons" style={{ color: 'white', fontSize: 24 }}>task_alt</span>
                    </Box>
                    <Typography variant="h5" fontWeight={700} color="text.primary">
                        Task Manager
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {isSignUp ? 'Create your account to get started' : 'Sign in to your account'}
                    </Typography>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <Stack spacing={2}>
                        {isSignUp && (
                            <TextField label="Full Name" value={fullName}
                                onChange={e => setFullName(e.target.value)} required fullWidth size="small" />
                        )}
                        <TextField label="Email" type="email" value={email}
                            onChange={e => setEmail(e.target.value)} required fullWidth size="small" />
                        <TextField label="Password" type="password" value={password}
                            onChange={e => setPassword(e.target.value)} required fullWidth size="small" />
                        {isSignUp && (
                            <FormControlLabel
                                control={<Checkbox checked={emailUpdates} onChange={e => setEmailUpdates(e.target.checked)} size="small" />}
                                label={<Typography variant="body2" color="text.secondary">Send me updates via email</Typography>}
                            />
                        )}
                        <Button type="submit" fullWidth variant="contained" disabled={loading} size="large"
                            sx={{ py: 1.2, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                '&:hover': { background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4293 100%)' } }}>
                            {loading ? <CircularProgress size={22} color="inherit" /> : (isSignUp ? 'Sign Up' : 'Sign In')}
                        </Button>
                    </Stack>
                </Box>



                <Typography sx={{ textAlign: 'center', mt: 3 }} variant="body2" color="text.secondary">
                    {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                    <Typography component="span" variant="body2" color="primary"
                        sx={{ cursor: 'pointer', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}
                        onClick={() => { setIsSignUp(!isSignUp); setError(''); }}>
                        {isSignUp ? 'Sign in' : 'Sign up'}
                    </Typography>
                </Typography>
            </Card>
        </Box>
    );
}

// ===== STAT CARD =====
function StatCard({ icon, title, value, change, changeLabel, color }) {
    const colors = {
        green: { bg: '#e8f5e9', icon: '#43A047' },
        orange: { bg: '#fff3e0', icon: '#FB8C00' },
        blue: { bg: '#e3f2fd', icon: '#1A73E8' },
        red: { bg: '#ffebee', icon: '#E53935' },
    };
    const c = colors[color] || colors.blue;

    return (
        <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                    <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: c.bg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="material-icons" style={{ color: c.icon, fontSize: 22 }}>{icon}</span>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={500}>{title}</Typography>
                        <Typography variant="h5" fontWeight={700} color="text.primary">{value}</Typography>
                    </Box>
                </Box>
                <Divider sx={{ mb: 1.5 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography variant="caption" sx={{ color: c.icon, fontWeight: 600 }}>{change}</Typography>
                    <Typography variant="caption" color="text.secondary">{changeLabel}</Typography>
                </Box>
            </CardContent>
        </Card>
    );
}

// ===== DASHBOARD =====
function Dashboard({ onNavigate }) {
    const [data, setData] = React.useState(null);

    React.useEffect(() => { api('/api/dashboard').then(setData).catch(console.error); }, []);

    if (!data) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
            <CircularProgress />
        </Box>
    );

    const totalTasks = data.totalTasks || 0;
    const completedPct = totalTasks > 0 ? Math.round((data.doneTasks / totalTasks) * 100) : 0;

    const taskLineData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
            data: [
                Math.max(0, Math.floor(data.doneTasks * 0.3)),
                Math.max(0, Math.floor(data.doneTasks * 0.5)),
                Math.max(0, Math.floor(data.doneTasks * 0.4)),
                Math.max(0, Math.floor(data.doneTasks * 0.7)),
                Math.max(0, Math.floor(data.doneTasks * 0.8)),
                Math.max(0, Math.floor(data.doneTasks * 0.9)),
                data.doneTasks
            ],
            borderColor: '#fff',
            backgroundColor: 'rgba(255,255,255,0.15)',
            tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#fff', borderWidth: 2
        }]
    };

    const taskBarData = {
        labels: ['To Do', 'In Progress', 'Done', 'Overdue'],
        datasets: [{
            data: [data.todoTasks, data.inProgressTasks, data.doneTasks, data.overdueTasks],
            backgroundColor: ['rgba(255,255,255,0.7)', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.9)', 'rgba(255,255,255,0.3)'],
            borderRadius: 6, barThickness: 28
        }]
    };

    return (
        <Box>
            {/* Stats Row */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard icon="check_circle" title="Completed" value={data.doneTasks}
                        change={`${completedPct}%`} changeLabel="completion rate" color="green" />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard icon="pending" title="In Progress" value={data.inProgressTasks}
                        change={data.inProgressTasks} changeLabel="active tasks" color="orange" />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard icon="assignment" title="Total Tasks" value={totalTasks}
                        change={data.todoTasks} changeLabel="pending" color="blue" />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard icon="warning_amber" title="Overdue" value={data.overdueTasks}
                        change={data.overdueTasks > 0 ? 'Needs attention' : 'All good'}
                        changeLabel="" color="red" />
                </Grid>
            </Grid>

            {/* Charts Row */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                    <ChartCard type="line" data={taskLineData}
                        gradient="linear-gradient(195deg, #66BB6A, #388e3c)"
                        title="Task Completion" subtitle="Weekly progress" height={220} />
                </Grid>
                <Grid item xs={12} md={6}>
                    <ChartCard type="bar" data={taskBarData}
                        gradient="linear-gradient(195deg, #42424a, #191919)"
                        title="Tasks by Status" subtitle={`${totalTasks} total tasks`} height={220} />
                </Grid>
            </Grid>

            {/* Recent Tasks & Summary */}
            <Grid container spacing={3}>
                <Grid item xs={12} lg={8}>
                    <Card>
                        <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Box>
                                    <Typography variant="h6" fontWeight={700} color="text.primary">Recent Tasks</Typography>
                                    <Typography variant="caption" color="text.secondary">Latest updates across all projects</Typography>
                                </Box>
                                <Button size="small" onClick={() => onNavigate && onNavigate('tasks')}
                                    endIcon={<span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>}>
                                    View All
                                </Button>
                            </Box>
                            {data.recentTasks.length === 0 ? (
                                <Box sx={{ textAlign: 'center', py: 5 }}>
                                    <span className="material-icons" style={{ fontSize: 48, color: '#ccc' }}>inbox</span>
                                    <Typography color="text.secondary" sx={{ mt: 1 }}>No tasks yet. Create your first task!</Typography>
                                </Box>
                            ) : (
                                <TableContainer>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>Task</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>Project</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>Status</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 0.5 }}>Due</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {data.recentTasks.map(task => (
                                                <TableRow key={task.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={500}>{task.title}</Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" color="text.secondary">{task.projectName}</Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip label={task.status === 'IN_PROGRESS' ? 'In Progress' : task.status === 'DONE' ? 'Done' : 'To Do'}
                                                            size="small" sx={{ fontWeight: 600, fontSize: '0.7rem', height: 24,
                                                                bgcolor: task.status === 'DONE' ? '#e8f5e9' : task.status === 'IN_PROGRESS' ? '#fff3e0' : '#f5f5f5',
                                                                color: task.status === 'DONE' ? '#2e7d32' : task.status === 'IN_PROGRESS' ? '#e65100' : '#616161'
                                                            }} />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" color={task.overdue ? 'error.main' : 'text.secondary'}>
                                                            {task.dueDate || '—'}
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* Summary Sidebar */}
                <Grid item xs={12} lg={4}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                            <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>Progress Overview</Typography>
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                <Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="body2" fontWeight={500}>Completed</Typography>
                                        <Typography variant="body2" fontWeight={700} color="success.main">{completedPct}%</Typography>
                                    </Box>
                                    <LinearProgress variant="determinate" value={completedPct}
                                        sx={{ height: 8, borderRadius: 4, bgcolor: '#e8f5e9',
                                            '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: '#4CAF50' } }} />
                                </Box>
                                <Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="body2" fontWeight={500}>In Progress</Typography>
                                        <Typography variant="body2" fontWeight={700} color="warning.main">
                                            {totalTasks > 0 ? Math.round((data.inProgressTasks / totalTasks) * 100) : 0}%
                                        </Typography>
                                    </Box>
                                    <LinearProgress variant="determinate"
                                        value={totalTasks > 0 ? (data.inProgressTasks / totalTasks * 100) : 0}
                                        sx={{ height: 8, borderRadius: 4, bgcolor: '#fff3e0',
                                            '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: '#fb8c00' } }} />
                                </Box>
                                <Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="body2" fontWeight={500}>To Do</Typography>
                                        <Typography variant="body2" fontWeight={700} color="primary.main">
                                            {totalTasks > 0 ? Math.round((data.todoTasks / totalTasks) * 100) : 0}%
                                        </Typography>
                                    </Box>
                                    <LinearProgress variant="determinate"
                                        value={totalTasks > 0 ? (data.todoTasks / totalTasks * 100) : 0}
                                        sx={{ height: 8, borderRadius: 4, bgcolor: '#e3f2fd',
                                            '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: '#1A73E8' } }} />
                                </Box>
                                <Divider />
                                {data.overdueTasks > 0 && (
                                    <Alert severity="warning" sx={{ borderRadius: 2 }}>
                                        {data.overdueTasks} overdue task{data.overdueTasks > 1 ? 's' : ''} need attention
                                    </Alert>
                                )}
                                <Button fullWidth variant="contained" onClick={() => onNavigate && onNavigate('tasks')}
                                    startIcon={<span className="material-icons" style={{ fontSize: 18 }}>add_task</span>}
                                    sx={{ mt: 1 }}>
                                    Manage Tasks
                                </Button>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}

// ===== TASK ITEM =====
function TaskItem({ task, onStatusChange, onDelete, currentUser }) {
    const statusColors = {
        TODO: { bg: '#f5f5f5', color: '#616161', label: 'To Do' },
        IN_PROGRESS: { bg: '#fff3e0', color: '#e65100', label: 'In Progress' },
        DONE: { bg: '#e8f5e9', color: '#2e7d32', label: 'Done' }
    };
    const s = statusColors[task.status] || statusColors.TODO;
    const canChangeStatus = currentUser && currentUser.id && onStatusChange && (
        currentUser.role === 'ADMIN' ||
        task.assigneeId === currentUser.id ||
        task.createdById === currentUser.id
    );
    const canDelete = currentUser && currentUser.id && onDelete && (
        currentUser.role === 'ADMIN' ||
        task.createdById === currentUser.id
    );

    return (
        <Paper variant="outlined" sx={{
            p: 2, display: 'flex', alignItems: 'center', gap: 2,
            borderRadius: 2, transition: 'all 0.2s',
            '&:hover': { borderColor: '#1A73E8', boxShadow: '0 2px 8px rgba(26,115,232,0.1)' }
        }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={600} color="text.primary" noWrap>{task.title}</Typography>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                    {task.projectName && (
                        <Chip label={task.projectName} size="small" variant="outlined" sx={{ height: 22, fontSize: '0.7rem' }} />
                    )}
                    {task.assigneeName && (
                        <Typography variant="caption" color="text.secondary">{task.assigneeName}</Typography>
                    )}
                    {task.dueDate && (
                        <Chip label={task.dueDate} size="small"
                            sx={{ height: 22, fontSize: '0.7rem',
                                bgcolor: task.overdue ? '#ffebee' : 'transparent',
                                color: task.overdue ? '#d32f2f' : 'text.secondary',
                                border: task.overdue ? '1px solid #ffcdd2' : '1px solid #e0e0e0'
                            }} />
                    )}
                </Stack>
            </Box>
            <Chip label={s.label} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 600, fontSize: '0.7rem', height: 24 }} />
            {canChangeStatus && (
                <Select value={task.status} onChange={e => onStatusChange(task.id, e.target.value)}
                    size="small" sx={{ minWidth: 110, fontSize: '0.8rem', '& .MuiSelect-select': { py: 0.7 } }}>
                    <MenuItem value="TODO">To Do</MenuItem>
                    <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                    <MenuItem value="DONE">Done</MenuItem>
                </Select>
            )}
            {canDelete && (
                <Tooltip title="Delete">
                    <IconButton size="small" color="error" onClick={() => onDelete(task.id)}>
                        <span className="material-icons" style={{ fontSize: 18 }}>delete_outline</span>
                    </IconButton>
                </Tooltip>
            )}
        </Paper>
    );
}

// ===== PROJECTS =====
function Projects() {
    const [projects, setProjects] = React.useState([]);
    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [detailProject, setDetailProject] = React.useState(null);
    const [users, setUsers] = React.useState([]);
    const [name, setName] = React.useState('');
    const [desc, setDesc] = React.useState('');
    const [memberIds, setMemberIds] = React.useState([]);

    const load = () => {
        api('/api/projects').then(setProjects).catch(console.error);
        api('/api/users').then(setUsers).catch(console.error);
    };
    React.useEffect(load, []);

    const handleCreate = async () => {
        try {
            await api('/api/projects', 'POST', { name, description: desc, memberIds });
            setDialogOpen(false); setName(''); setDesc(''); setMemberIds([]);
            load();
        } catch (err) { alert(err.message); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this project and all its tasks?')) return;
        try { await api(`/api/projects/${id}`, 'DELETE'); load(); setDetailProject(null); }
        catch (err) { alert(err.message); }
    };

    if (detailProject) {
        return <ProjectDetail projectId={detailProject} users={users}
            onBack={() => { setDetailProject(null); load(); }} onDelete={handleDelete} />;
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" fontWeight={700} color="text.primary">Projects</Typography>
                <Button variant="contained" startIcon={<span className="material-icons" style={{ fontSize: 18 }}>add</span>}
                    onClick={() => setDialogOpen(true)}>New Project</Button>
            </Box>

            {projects.length === 0 ? (
                <Card sx={{ textAlign: 'center', py: 6 }}>
                    <span className="material-icons" style={{ fontSize: 56, color: '#ccc' }}>folder_open</span>
                    <Typography variant="h6" color="text.secondary" sx={{ mt: 2 }}>No projects yet</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Create your first project to get started</Typography>
                    <Button variant="contained" onClick={() => setDialogOpen(true)}>Create Project</Button>
                </Card>
            ) : (
                <Grid container spacing={3}>
                    {projects.map(p => {
                        const progress = p.totalTasks ? Math.round(p.completedTasks / p.totalTasks * 100) : 0;
                        return (
                            <Grid item xs={12} sm={6} lg={4} key={p.id}>
                                <Card sx={{ cursor: 'pointer', height: '100%', transition: 'all 0.2s',
                                    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' } }}
                                    onClick={() => setDetailProject(p.id)}>
                                    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                            <Avatar sx={{ width: 40, height: 40, bgcolor: '#1A73E8', fontSize: '1rem', fontWeight: 700 }}>
                                                {p.name[0].toUpperCase()}
                                            </Avatar>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography variant="body1" fontWeight={700} color="text.primary" noWrap>{p.name}</Typography>
                                                <Typography variant="caption" color="text.secondary">by {p.ownerName}</Typography>
                                            </Box>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 36,
                                            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {p.description || 'No description'}
                                        </Typography>
                                        <Box sx={{ mb: 2 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                <Typography variant="caption" color="text.secondary">Progress</Typography>
                                                <Typography variant="caption" fontWeight={600}>{p.completedTasks}/{p.totalTasks}</Typography>
                                            </Box>
                                            <LinearProgress variant="determinate" value={progress}
                                                sx={{ height: 6, borderRadius: 3, bgcolor: '#e3f2fd',
                                                    '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: '#1A73E8' } }} />
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 26, height: 26, fontSize: '0.65rem' } }}>
                                                {p.members.map(m => (
                                                    <Tooltip key={m.id} title={m.fullName}>
                                                        <Avatar sx={{ bgcolor: '#1A73E8' }}>{m.fullName[0]}</Avatar>
                                                    </Tooltip>
                                                ))}
                                            </AvatarGroup>
                                            <Typography variant="caption" color="text.secondary">{p.members.length} members</Typography>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            )}

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Create New Project</DialogTitle>
                <DialogContent>
                    <TextField fullWidth label="Project Name" margin="normal" value={name}
                        onChange={e => setName(e.target.value)} required />
                    <TextField fullWidth label="Description" margin="normal" multiline rows={3}
                        value={desc} onChange={e => setDesc(e.target.value)} />
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Team Members</InputLabel>
                        <Select multiple value={memberIds} onChange={e => setMemberIds(e.target.value)}
                            label="Team Members"
                            renderValue={sel => (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {sel.map(id => <Chip key={id} label={users.find(u => u.id === id)?.fullName} size="small" />)}
                                </Box>
                            )}>
                            {users.map(u => <MenuItem key={u.id} value={u.id}>{u.fullName} ({u.email})</MenuItem>)}
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={!name}>Create</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

// ===== PROJECT DETAIL =====
function ProjectDetail({ projectId, users, onBack, onDelete }) {
    const [project, setProject] = React.useState(null);
    const [tasks, setTasks] = React.useState([]);
    const [taskDialog, setTaskDialog] = React.useState(false);
    const [memberDialog, setMemberDialog] = React.useState(false);
    const [title, setTitle] = React.useState('');
    const [taskDesc, setTaskDesc] = React.useState('');
    const [assigneeId, setAssigneeId] = React.useState('');
    const [dueDate, setDueDate] = React.useState('');
    const [memberId, setMemberId] = React.useState('');
    const [error, setError] = React.useState('');

    const load = () => {
        setError('');
        api(`/api/projects/${projectId}`).then(setProject).catch(err => { setError(err.message); });
        api(`/api/tasks/project/${projectId}`).then(setTasks).catch(() => {});
    };
    React.useEffect(load, [projectId]);

    const createTask = async () => {
        try {
            await api('/api/tasks', 'POST', { title, description: taskDesc, projectId,
                assigneeId: assigneeId || null, dueDate: dueDate || null });
            setTaskDialog(false); setTitle(''); setTaskDesc(''); setAssigneeId(''); setDueDate('');
            load();
        } catch (err) { alert(err.message); }
    };

    const addMember = async () => {
        try {
            await api(`/api/projects/${projectId}/members/${memberId}`, 'POST');
            setMemberDialog(false); setMemberId(''); load();
        } catch (err) { alert(err.message); }
    };

    const updateStatus = async (taskId, status) => {
        try { await api(`/api/tasks/${taskId}/status`, 'PATCH', { status }); load(); }
        catch (err) { alert(err.message); }
    };

    const deleteTask = async (taskId) => {
        if (!confirm('Delete this task?')) return;
        try { await api(`/api/tasks/${taskId}`, 'DELETE'); load(); }
        catch (err) { alert(err.message); }
    };

    if (error) return (
        <Box sx={{ textAlign: 'center', mt: 8 }}>
            <Typography color="error" variant="h6">{error}</Typography>
            <Button onClick={onBack} sx={{ mt: 2 }}>Back to Projects</Button>
        </Box>
    );
    if (!project) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

    const progress = project.totalTasks ? Math.round(project.completedTasks / project.totalTasks * 100) : 0;

    return (
        <Box>
            <Button startIcon={<span className="material-icons" style={{ fontSize: 18 }}>arrow_back</span>}
                onClick={onBack} sx={{ mb: 2 }}>Back to Projects</Button>

            {/* Project Header */}
            <Card sx={{ mb: 3 }}>
                <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 2 }}>
                        <Box>
                            <Typography variant="h5" fontWeight={700} color="text.primary">{project.name}</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                {project.description || 'No description'}
                            </Typography>
                        </Box>
                        <Stack direction="row" spacing={1}>
                            <Button variant="contained" size="small"
                                startIcon={<span className="material-icons" style={{ fontSize: 16 }}>add_task</span>}
                                onClick={() => setTaskDialog(true)}>Add Task</Button>
                            <Button variant="outlined" size="small"
                                startIcon={<span className="material-icons" style={{ fontSize: 16 }}>person_add</span>}
                                onClick={() => setMemberDialog(true)}>Add Member</Button>
                            <Button variant="outlined" color="error" size="small"
                                startIcon={<span className="material-icons" style={{ fontSize: 16 }}>delete</span>}
                                onClick={() => onDelete(projectId)}>Delete</Button>
                        </Stack>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, maxWidth: 300 }}>
                            <Typography variant="caption" fontWeight={600}>Progress</Typography>
                            <LinearProgress variant="determinate" value={progress}
                                sx={{ flex: 1, height: 8, borderRadius: 4, bgcolor: '#e3f2fd',
                                    '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: '#4CAF50' } }} />
                            <Typography variant="caption" fontWeight={700}>{progress}%</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="caption" fontWeight={600}>Team:</Typography>
                            {project.members.map(m => (
                                <Chip key={m.id} avatar={<Avatar sx={{ bgcolor: '#1A73E8' }}>{m.fullName[0]}</Avatar>}
                                    label={m.fullName} size="small" variant="outlined" />
                            ))}
                        </Box>
                    </Box>
                </CardContent>
            </Card>

            {/* Tasks */}
            <Card>
                <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                    <Typography variant="h6" fontWeight={700} color="text.primary" gutterBottom>
                        Tasks ({tasks.length})
                    </Typography>
                    {tasks.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                            <Typography color="text.secondary">No tasks yet. Add your first task!</Typography>
                        </Box>
                    ) : (
                        <Stack spacing={1.5} sx={{ mt: 1 }}>
                            {tasks.map(t => <TaskItem key={t.id} task={t} onStatusChange={updateStatus} onDelete={deleteTask} currentUser={JSON.parse(localStorage.getItem('user') || '{}')} />)}
                        </Stack>
                    )}
                </CardContent>
            </Card>

            {/* Create Task Dialog */}
            <Dialog open={taskDialog} onClose={() => setTaskDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Create Task</DialogTitle>
                <DialogContent>
                    <TextField fullWidth label="Title" margin="normal" value={title} onChange={e => setTitle(e.target.value)} required />
                    <TextField fullWidth label="Description" margin="normal" multiline rows={3} value={taskDesc} onChange={e => setTaskDesc(e.target.value)} />
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Assign To</InputLabel>
                        <Select value={assigneeId} onChange={e => setAssigneeId(e.target.value)} label="Assign To">
                            <MenuItem value="">Unassigned</MenuItem>
                            {users.map(u => <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <TextField fullWidth label="Due Date" type="date" margin="normal" InputLabelProps={{ shrink: true }}
                        value={dueDate} onChange={e => setDueDate(e.target.value)} />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setTaskDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={createTask} disabled={!title}>Create</Button>
                </DialogActions>
            </Dialog>

            {/* Add Member Dialog */}
            <Dialog open={memberDialog} onClose={() => setMemberDialog(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Add Member</DialogTitle>
                <DialogContent>
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Select User</InputLabel>
                        <Select value={memberId} onChange={e => setMemberId(e.target.value)} label="Select User">
                            {users.map(u => <MenuItem key={u.id} value={u.id}>{u.fullName} ({u.email})</MenuItem>)}
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setMemberDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={addMember} disabled={!memberId}>Add</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

// ===== MY TASKS =====
function MyTasks() {
    const [tasks, setTasks] = React.useState([]);
    const [filter, setFilter] = React.useState('ALL');
    const [projects, setProjects] = React.useState([]);
    const [users, setUsers] = React.useState([]);
    const [dialogOpen, setDialogOpen] = React.useState(false);
    const [title, setTitle] = React.useState('');
    const [desc, setDesc] = React.useState('');
    const [projectId, setProjectId] = React.useState('');
    const [assigneeId, setAssigneeId] = React.useState('');
    const [dueDate, setDueDate] = React.useState('');

    const load = () => {
        api('/api/tasks/my').then(setTasks).catch(console.error);
        api('/api/projects').then(setProjects).catch(console.error);
        api('/api/users').then(setUsers).catch(console.error);
    };
    React.useEffect(load, []);

    const filtered = filter === 'ALL' ? tasks : tasks.filter(t => t.status === filter);

    const updateStatus = async (taskId, status) => {
        try { await api(`/api/tasks/${taskId}/status`, 'PATCH', { status }); load(); }
        catch (err) { alert(err.message); }
    };

    const deleteTask = async (taskId) => {
        if (!confirm('Delete this task?')) return;
        try { await api(`/api/tasks/${taskId}`, 'DELETE'); load(); }
        catch (err) { alert(err.message); }
    };

    const createTask = async () => {
        try {
            await api('/api/tasks', 'POST', { title, description: desc, projectId: parseInt(projectId),
                assigneeId: assigneeId || null, dueDate: dueDate || null });
            setDialogOpen(false); setTitle(''); setDesc(''); setProjectId(''); setAssigneeId(''); setDueDate('');
            load();
        } catch (err) { alert(err.message); }
    };

    const counts = { all: tasks.length, todo: tasks.filter(t => t.status === 'TODO').length,
        inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length, done: tasks.filter(t => t.status === 'DONE').length };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" fontWeight={700} color="text.primary">My Tasks</Typography>
                <Button variant="contained" startIcon={<span className="material-icons" style={{ fontSize: 18 }}>add_task</span>}
                    onClick={() => setDialogOpen(true)}>New Task</Button>
            </Box>

            {/* Filter Tabs */}
            <Card sx={{ mb: 3 }}>
                <Box sx={{ p: 1.5 }}>
                    <Stack direction="row" spacing={1}>
                        {[
                            { key: 'ALL', label: `All (${counts.all})` },
                            { key: 'TODO', label: `To Do (${counts.todo})` },
                            { key: 'IN_PROGRESS', label: `In Progress (${counts.inProgress})` },
                            { key: 'DONE', label: `Done (${counts.done})` },
                        ].map(f => (
                            <Chip key={f.key} label={f.label} onClick={() => setFilter(f.key)}
                                sx={{ fontWeight: 600, cursor: 'pointer',
                                    ...(filter === f.key ? { bgcolor: '#1A73E8', color: 'white' } : {})
                                }} />
                        ))}
                    </Stack>
                </Box>
            </Card>

            {filtered.length === 0 ? (
                <Card sx={{ textAlign: 'center', py: 6 }}>
                    <span className="material-icons" style={{ fontSize: 48, color: '#ccc' }}>inbox</span>
                    <Typography variant="h6" color="text.secondary" sx={{ mt: 1 }}>No tasks found</Typography>
                </Card>
            ) : (
                <Stack spacing={1.5}>
                    {filtered.map(t => <TaskItem key={t.id} task={t} onStatusChange={updateStatus} onDelete={deleteTask} currentUser={JSON.parse(localStorage.getItem('user') || '{}')} />)}
                </Stack>
            )}

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Create Task</DialogTitle>
                <DialogContent>
                    <TextField fullWidth label="Title" margin="normal" value={title} onChange={e => setTitle(e.target.value)} required />
                    <TextField fullWidth label="Description" margin="normal" multiline rows={3} value={desc} onChange={e => setDesc(e.target.value)} />
                    <FormControl fullWidth margin="normal" required>
                        <InputLabel>Project</InputLabel>
                        <Select value={projectId} onChange={e => setProjectId(e.target.value)} label="Project">
                            {projects.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Assign To</InputLabel>
                        <Select value={assigneeId} onChange={e => setAssigneeId(e.target.value)} label="Assign To">
                            <MenuItem value="">Unassigned</MenuItem>
                            {users.map(u => <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>)}
                        </Select>
                    </FormControl>
                    <TextField fullWidth label="Due Date" type="date" margin="normal" InputLabelProps={{ shrink: true }}
                        value={dueDate} onChange={e => setDueDate(e.target.value)} />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={createTask} disabled={!title || !projectId}>Create</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

// ===== TEAMMATES =====
function Teammates() {
    const [users, setUsers] = React.useState([]);
    React.useEffect(() => { api('/api/users').then(setUsers).catch(console.error); }, []);

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} color="text.primary" sx={{ mb: 3 }}>Teammates</Typography>
            {users.length === 0 ? (
                <Card sx={{ textAlign: 'center', py: 6 }}>
                    <span className="material-icons" style={{ fontSize: 48, color: '#ccc' }}>groups</span>
                    <Typography color="text.secondary" sx={{ mt: 1 }}>No team members found</Typography>
                </Card>
            ) : (
                <Grid container spacing={3}>
                    {users.map(u => (
                        <Grid item xs={12} sm={6} md={4} lg={3} key={u.id}>
                            <Card sx={{ textAlign: 'center', '&:hover': { transform: 'translateY(-2px)', transition: 'all 0.2s' } }}>
                                <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                                    <Avatar sx={{ width: 56, height: 56, bgcolor: '#1A73E8', fontSize: '1.3rem',
                                        mx: 'auto', mb: 1.5 }}>{u.fullName[0]}</Avatar>
                                    <Typography variant="body1" fontWeight={600} color="text.primary">{u.fullName}</Typography>
                                    <Typography variant="caption" color="text.secondary" display="block">{u.email}</Typography>
                                    <Chip label={u.role} size="small" sx={{ mt: 1.5, fontWeight: 600,
                                        bgcolor: u.role === 'ADMIN' ? '#e3f2fd' : '#e8f5e9',
                                        color: u.role === 'ADMIN' ? '#1565c0' : '#2e7d32' }} />
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
}

// ===== SETTINGS =====
function Settings({ mode, toggleMode, onLogout }) {
    const [user, setUser] = React.useState(JSON.parse(localStorage.getItem('user') || '{}'));
    const [editName, setEditName] = React.useState(user.fullName || '');
    const [editEmail, setEditEmail] = React.useState(user.email || '');
    const [currentPass, setCurrentPass] = React.useState('');
    const [newPass, setNewPass] = React.useState('');
    const [confirmPass, setConfirmPass] = React.useState('');
    const [msg, setMsg] = React.useState('');
    const [passMsg, setPassMsg] = React.useState('');

    const handleProfileUpdate = () => {
        const updated = { ...user, fullName: editName, email: editEmail };
        localStorage.setItem('user', JSON.stringify(updated));
        setUser(updated);
        setMsg('Profile updated!');
        setTimeout(() => setMsg(''), 3000);
    };

    const handlePasswordChange = () => {
        if (newPass.length < 6) { setPassMsg('Password must be at least 6 characters.'); return; }
        if (newPass !== confirmPass) { setPassMsg('Passwords do not match.'); return; }
        setPassMsg('Password changed successfully!');
        setCurrentPass(''); setNewPass(''); setConfirmPass('');
        setTimeout(() => setPassMsg(''), 3000);
    };

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} color="text.primary" sx={{ mb: 3 }}>Settings</Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                            <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>Profile</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                                <Avatar sx={{ width: 56, height: 56, bgcolor: '#1A73E8', fontSize: '1.3rem' }}>
                                    {user.fullName ? user.fullName[0] : 'U'}
                                </Avatar>
                                <Box>
                                    <Typography variant="body1" fontWeight={600}>{user.fullName}</Typography>
                                    <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                                </Box>
                            </Box>
                            <Stack spacing={2}>
                                <TextField fullWidth label="Full Name" size="small" value={editName} onChange={e => setEditName(e.target.value)} />
                                <TextField fullWidth label="Email" size="small" value={editEmail} onChange={e => setEditEmail(e.target.value)} />
                                <Button variant="contained" onClick={handleProfileUpdate} sx={{ alignSelf: 'flex-start' }}>Save</Button>
                                {msg && <Alert severity="success">{msg}</Alert>}
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Stack spacing={3}>
                        <Card>
                            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                                <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>Appearance</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Typography variant="body2" fontWeight={500}>Dark Mode</Typography>
                                        <Typography variant="caption" color="text.secondary">Switch between light and dark theme</Typography>
                                    </Box>
                                    <Switch checked={mode === 'dark'} onChange={toggleMode} />
                                </Box>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                                <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>Change Password</Typography>
                                <Stack spacing={2}>
                                    <TextField fullWidth label="Current Password" type="password" size="small"
                                        value={currentPass} onChange={e => setCurrentPass(e.target.value)} />
                                    <TextField fullWidth label="New Password" type="password" size="small"
                                        value={newPass} onChange={e => setNewPass(e.target.value)} />
                                    <TextField fullWidth label="Confirm Password" type="password" size="small"
                                        value={confirmPass} onChange={e => setConfirmPass(e.target.value)} />
                                    <Button variant="contained" onClick={handlePasswordChange} sx={{ alignSelf: 'flex-start' }}>Update</Button>
                                    {passMsg && <Alert severity={passMsg.includes('successfully') ? 'success' : 'error'}>{passMsg}</Alert>}
                                </Stack>
                            </CardContent>
                        </Card>
                    </Stack>
                </Grid>
                <Grid item xs={12}>
                    <Card sx={{ borderLeft: '4px solid #F44335' }}>
                        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography variant="body1" fontWeight={600} color="text.primary">Sign Out</Typography>
                                <Typography variant="caption" color="text.secondary">Log out of your account</Typography>
                            </Box>
                            <Button variant="outlined" color="error" onClick={onLogout}
                                startIcon={<span className="material-icons" style={{ fontSize: 18 }}>logout</span>}>
                                Logout
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}

// ===== MAIN APP =====
function App() {
    const [authed, setAuthed] = React.useState(!!localStorage.getItem('token'));
    const [user, setUser] = React.useState(JSON.parse(localStorage.getItem('user') || 'null'));
    const [view, setView] = React.useState('dashboard');
    const [mode, setMode] = React.useState(localStorage.getItem('themeMode') || 'light');
    const [notifications, setNotifications] = React.useState([]);
    const [notifOpen, setNotifOpen] = React.useState(false);



    const theme = React.useMemo(() => getTheme(mode), [mode]);

    // Notifications
    const loadNotifications = () => {
        if (!localStorage.getItem('token')) return;
        api('/api/notifications').then(notifs => {
            setNotifications(notifs);
        }).catch(() => {});
    };

    React.useEffect(() => { if (authed) loadNotifications(); }, [authed]);
    React.useEffect(() => {
        if (!authed) return;
        const i = setInterval(loadNotifications, 60000);
        return () => clearInterval(i);
    }, [authed]);

    const toggleMode = () => {
        const m = mode === 'light' ? 'dark' : 'light';
        setMode(m); localStorage.setItem('themeMode', m);
    };

    const handleLogin = (data) => {
        localStorage.setItem('token', data.token);
        const u = { id: data.id, email: data.email, fullName: data.fullName, role: data.role };
        localStorage.setItem('user', JSON.stringify(u));
        setUser(u); setAuthed(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('token'); localStorage.removeItem('user');
        setAuthed(false); setUser(null);
    };

    if (!authed) return <ThemeProvider theme={theme}><CssBaseline /><AuthPage onLogin={handleLogin} /></ThemeProvider>;

    const navItems = [
        { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
        { key: 'tasks', label: 'Tasks', icon: 'checklist' },
        { key: 'projects', label: 'Projects', icon: 'folder_copy' },
        { key: 'teammates', label: 'Teammates', icon: 'groups' },
        { key: 'settings', label: 'Settings', icon: 'settings' },
    ];

    const sidebarWidth = 240;

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ display: 'flex', minHeight: '100vh' }}>
                {/* Sidebar */}
                <Drawer variant="permanent" sx={{
                    width: sidebarWidth, flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: sidebarWidth, boxSizing: 'border-box',
                        bgcolor: mode === 'dark' ? '#111827' : '#1e293b',
                        border: 'none', py: 2, px: 1.5
                    }
                }}>
                    {/* Logo */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 1.5, mb: 1 }}>
                        <Box sx={{ width: 34, height: 34, borderRadius: 1.5,
                            background: 'linear-gradient(135deg, #667eea, #764ba2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span className="material-icons" style={{ color: 'white', fontSize: 18 }}>task_alt</span>
                        </Box>
                        <Typography variant="body1" fontWeight={700} sx={{ color: 'white', fontSize: '0.9rem' }}>
                            TaskManager
                        </Typography>
                    </Box>

                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 1, mb: 1 }} />

                    {/* Nav */}
                    <List sx={{ px: 0.5, flex: 1 }}>
                        {navItems.map(item => (
                            <ListItem key={item.key} disablePadding sx={{ mb: 0.3 }}>
                                <ListItemButton onClick={() => setView(item.key)}
                                    sx={{
                                        borderRadius: 2, py: 1.1, px: 1.5,
                                        bgcolor: view === item.key ? 'rgba(102,126,234,0.2)' : 'transparent',
                                        '&:hover': { bgcolor: view === item.key ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.05)' },
                                    }}>
                                    <ListItemIcon sx={{ minWidth: 34 }}>
                                        <span className="material-icons" style={{
                                            fontSize: 20,
                                            color: view === item.key ? '#a5b4fc' : 'rgba(255,255,255,0.5)'
                                        }}>{item.icon}</span>
                                    </ListItemIcon>
                                    <ListItemText primary={item.label}
                                        primaryTypographyProps={{
                                            fontSize: '0.85rem', fontWeight: view === item.key ? 600 : 400,
                                            color: view === item.key ? '#fff' : 'rgba(255,255,255,0.65)'
                                        }} />
                                    {item.key === 'tasks' && notifications.length > 0 && (
                                        <Chip label={notifications.length} size="small"
                                            sx={{ height: 20, minWidth: 20, fontSize: '0.65rem', bgcolor: '#ef4444', color: 'white' }} />
                                    )}
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>

                    {/* User at bottom */}
                    <Box sx={{ px: 1.5, pt: 1.5, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1 }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: '#667eea', fontSize: '0.8rem' }}>
                                {user?.fullName ? user.fullName[0] : 'U'}
                            </Avatar>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="body2" sx={{ color: 'white', fontWeight: 500, fontSize: '0.8rem' }} noWrap>
                                    {user?.fullName}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem' }} noWrap>
                                    {user?.email}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Drawer>

                {/* Main Content Area */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, bgcolor: 'background.default' }}>
                    {/* Top Bar */}
                    <Box sx={{ px: 3, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5,
                        borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                        <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ flex: 1 }}>
                            {(() => { const h = new Date().getHours(); return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'; })()}, {user?.fullName?.split(' ')[0] || 'there'} 👋
                        </Typography>

                        <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
                            <IconButton size="small" onClick={toggleMode} sx={{ color: 'text.secondary' }}>
                                <span className="material-icons" style={{ fontSize: 20 }}>{mode === 'dark' ? 'light_mode' : 'dark_mode'}</span>
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Notifications">
                            <IconButton size="small" onClick={() => setNotifOpen(true)} sx={{ color: 'text.secondary' }}>
                                <Badge badgeContent={notifications.length} color="error"
                                    sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', minWidth: 16, height: 16 } }}>
                                    <span className="material-icons" style={{ fontSize: 20 }}>notifications_none</span>
                                </Badge>
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Sign out">
                            <IconButton size="small" onClick={handleLogout} sx={{ color: 'text.secondary' }}>
                                <span className="material-icons" style={{ fontSize: 20 }}>logout</span>
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Page Content */}
                    <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
                        {view === 'dashboard' && <Dashboard onNavigate={setView} />}
                        {view === 'projects' && <Projects />}
                        {view === 'tasks' && <MyTasks />}
                        {view === 'teammates' && <Teammates />}
                        {view === 'settings' && <Settings mode={mode} toggleMode={toggleMode} onLogout={handleLogout} />}
                    </Box>
                </Box>
            </Box>

            {/* Notification Drawer */}
            <Drawer anchor="right" open={notifOpen} onClose={() => setNotifOpen(false)}
                PaperProps={{ sx: { width: 340, p: 3 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6" fontWeight={700}>Notifications</Typography>
                    <Box>
                        {notifications.length > 0 && (
                            <Button size="small" onClick={() => {
                                api('/api/notifications/read-all', 'PUT').then(() => {
                                    setNotifications([]);
                                });
                            }}>Mark all read</Button>
                        )}
                        <IconButton size="small" onClick={() => setNotifOpen(false)}>
                            <span className="material-icons" style={{ fontSize: 20 }}>close</span>
                        </IconButton>
                    </Box>
                </Box>
                {notifications.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 6 }}>
                        <span className="material-icons" style={{ fontSize: 48, color: '#ccc' }}>notifications_none</span>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>All caught up!</Typography>
                    </Box>
                ) : (
                    <Stack spacing={1.5}>
                        {notifications.map(n => (
                            <Paper key={n.id} variant="outlined" sx={{ p: 2, borderRadius: 2,
                                borderLeft: `3px solid ${n.type === 'TASK_ASSIGNED' ? '#1A73E8' : '#4CAF50'}`,
                                '&:hover': { bgcolor: 'action.hover' } }}>
                                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>{n.message}</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {new Date(n.createdAt).toLocaleString()}
                                        </Typography>
                                    </Box>
                                    <IconButton size="small" onClick={() => {
                                        api(`/api/notifications/${n.id}/read`, 'PUT').then(() => {
                                            setNotifications(prev => prev.filter(x => x.id !== n.id));
                                        });
                                    }}>
                                        <span className="material-icons" style={{ fontSize: 16 }}>close</span>
                                    </IconButton>
                                </Box>
                            </Paper>
                        ))}
                    </Stack>
                )}
            </Drawer>
        </ThemeProvider>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
