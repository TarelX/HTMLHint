const ChildProcess = require('child_process')
const path = require('path')

describe('Executable', () => {
  it('should close stream before exit', (done) => {
    const c = ChildProcess.spawn('node', [
      path.resolve(__dirname, '../bin/htmlhint'),
      '--format',
      'json',
      path.resolve(__dirname, './html/executable.html'),
    ])
    let stdoutEnd = false
    let processEnd = false
    let isDone = 0

    function checkDone() {
      isDone++
      if (isDone == 2) {
        done()
      }
    }

    c.stdout.on('close', () => {
      stdoutEnd = true
      checkDone()
    })

    c.on('exit', () => {
      processEnd = true
      checkDone()
    })

    c.stdout.on('data', () => {
      expect(stdoutEnd || processEnd).toBe(false)
    })
  })

  it('should report custom rule load errors without interrupting linting', () => {
    const rulePath = path.resolve(__dirname, './cli/invalid-rule.cjs')
    const result = ChildProcess.spawnSync(
      process.execPath,
      [
        path.resolve(__dirname, '../bin/htmlhint'),
        '--format',
        'json',
        '--rules',
        'tag-pair',
        '--rulesdir',
        rulePath,
        path.resolve(__dirname, './html/executable.html'),
      ],
      { encoding: 'utf8' }
    )

    expect(result.stderr).toContain(
      `Could not load custom rule "${rulePath}": Rule initialization failed.`
    )
    expect(result.status).toBe(1)
    expect(JSON.parse(result.stdout)[0].messages).not.toHaveLength(0)
  })
})

describe('Config', () => {
  it('should not display warning log message when it can parse config file', (done) => {
    ChildProcess.exec(
      [
        'node',
        path.resolve(__dirname, '../bin/htmlhint'),
        path.resolve(__dirname, './html/executable.html'),
        '--config',
        path.resolve(__dirname, './conf/valid-json.conf'),
      ].join(' '),
      (error, stdout) => {
        expect(stdout).toContain('Config loaded:')
        done()
      }
    )
  })

  it('should display warning log message when it can not parse config file', (done) => {
    ChildProcess.exec(
      [
        'node',
        path.resolve(__dirname, '../bin/htmlhint'),
        path.resolve(__dirname, './html/executable.html'),
        '--config',
        path.resolve(__dirname, './conf/invalid-json.conf'),
      ].join(' '),
      (error, stdout) => {
        expect(stdout).toContain('Config could not be parsed:')
        done()
      }
    )
  })
})
