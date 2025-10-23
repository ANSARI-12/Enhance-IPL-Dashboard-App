import {Component} from 'react'
import Loader from 'react-loader-spinner'
import {Link} from 'react-router-dom'
import LatestMatch from '../LatestMatch'
import MatchCard from '../MatchCard'
import PieChart from '../PieChart'
import './index.css'

const teamMatchesApiUrl = 'https://apis.ccbp.in/ipl/'

class TeamMatches extends Component {
  state = {
    isLoading: true,
    teamData: {},
  }

  componentDidMount() {
    this.fetchTeamMatches()
  }

  formatMatchData = match => ({
    id: match.id,
    date: match.date,
    venue: match.venue,
    result: match.result,
    umpires: match.umpires,
    competingTeam: match.competing_team,
    competingTeamLogo: match.competing_team_logo,
    firstInnings: match.first_innings,
    secondInnings: match.second_innings,
    manOfTheMatch: match.man_of_the_match,
    matchStatus: match.match_status,
  })

  fetchTeamMatches = async () => {
    const {match} = this.props
    const {id} = match.params
    const response = await fetch(`${teamMatchesApiUrl}${id}`)
    const data = await response.json()

    const formattedData = {
      teamBannerURL: data.team_banner_url,
      latestMatch: this.formatMatchData(data.latest_match_details),
      recentMatches: data.recent_matches.map(this.formatMatchData),
    }

    setTimeout(() => {
      this.setState({teamData: formattedData, isLoading: false})
    }, 0)
  }

  getMatchCount = status => {
    const {teamData} = this.state
    const {latestMatch, recentMatches} = teamData
    const recent = recentMatches.filter(match => match.matchStatus === status)
      .length
    const latest = latestMatch.matchStatus === status ? 1 : 0
    return recent + latest
  }

  getPieChartData = () => {
    const pieData = [
      {name: 'Won', value: this.getMatchCount('Won')},
      {name: 'Lost', value: this.getMatchCount('Lost')},
      {name: 'Drawn', value: this.getMatchCount('Drawn')},
    ]
    const adjustedData = pieData.map(item => ({
      ...item,
      value: item.value > 0 ? item.value : 1,
    }))

    return adjustedData
  }

  renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <Loader type="Oval" color="#ffffff" height={50} width={50} />
    </div>
  )

  renderTeamMatches = () => {
    const {teamData} = this.state
    const {teamBannerURL, latestMatch, recentMatches} = teamData

    return (
      <div className="responsive-container">
        <img src={teamBannerURL} alt="team banner" className="team-banner" />
        <LatestMatch latestMatchData={latestMatch} />
        <h1 className="latest-match-heading mt-3">Team Statistics</h1>
        <PieChart data={this.getPieChartData()} />
        <ul className="recent-matches-list">
          {recentMatches.map(match => (
            <MatchCard key={match.id} matchDetails={match} />
          ))}
        </ul>
        <Link to="/">
          <button type="button" className="btn btn-outline-info mb-2">
            Back
          </button>
        </Link>
      </div>
    )
  }

  render() {
    const {isLoading} = this.state
    return (
      <div className="team-matches-container">
        {isLoading ? this.renderLoader() : this.renderTeamMatches()}
      </div>
    )
  }
}

export default TeamMatches
